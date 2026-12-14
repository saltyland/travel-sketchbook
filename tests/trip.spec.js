import { test, expect } from '@playwright/test';

test.beforeEach(async ({page}) => {
  page.on('pageerror', error => { throw error; });
});

async function enter(page, chapter='guide') {
  await page.goto('/'+chapter+'.html',{waitUntil:'domcontentloaded'});
  await page.locator('.as-visitor').click();
  await expect(page.locator('#traveler')).not.toBeVisible();
}

test('cover opens before guest selection, then remembers the guest', async ({page}) => {
  test.setTimeout(60000);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/',{waitUntil:'domcontentloaded'});
  await expect(page.locator('#opening')).toBeVisible();
  await expect(page.locator('#traveler')).toBeHidden();
  await expect(page.locator('#opening')).toBeHidden({timeout:20000});
  await expect(page.locator('#traveler')).toBeVisible();
  await page.locator('.as-visitor').click();
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(page.locator('.who')).toBeVisible();
  await expect(page.locator('#opening, #traveler').filter({visible:true})).toHaveCount(0);
  await page.locator('.hero-jump').click();
  await expect(page).toHaveURL(/#schedule$/, {timeout:20000});
});

test('itinerary detail, map shortcuts and packing list', async ({page}) => {
  await enter(page);
  await page.locator('.hero-jump').click();
  const cards = page.locator('.event');
  expect(await cards.count()).toBeGreaterThan(0);
  for (const card of await cards.all()) {
    const map = card.locator('.map-shortcut');
    await expect(map).toHaveAttribute('href',/google\.com\/maps\/search.*query=.+/);
    await expect(map).toBeVisible();
  }
  await page.locator('.folio-card').first().click();
  await expect(page.locator('#event-page')).toBeVisible();
  await page.locator('.folio-close').click();
  await page.locator('.book-nav a[href="#prepare"]').click();
  const item = page.locator('#prepare input[type=checkbox]').first();
  await item.check();
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(item).toBeChecked();
});

test('Japanese search finds food and plays the matching audio', async ({page}) => {
  await enter(page,'phrases');
  const input = page.locator('#word-query');
  await input.fill('かきごおり');
  const results = page.locator('.word-results .phrase-card');
  await expect(results.first()).toContainText('かき氷');
  expect(await results.count()).toBeGreaterThan(1);
  const audio = await results.first().getAttribute('data-audio');
  // WebKit on Windows may delegate media requests to the OS.
  await page.evaluate(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      window.requestedAudio = this.src;
      return play.call(this);
    };
  });
  await results.first().click();
  const requested = await page.evaluate(()=>window.requestedAudio);
  expect(requested).toBe(new URL(audio,page.url()).href);
  const response = await page.request.get(requested,{headers:{Range:'bytes=0-43'}});
  expect(response.status()).toBe(206);
  expect((await response.body()).subarray(0,4).toString()).toBe('RIFF');
  await input.fill('存在しない語句xyz');
  await expect(results).toHaveCount(0);
  await input.clear();
  await expect(page.locator('#meal0')).toBeVisible();
});

test('partial repayment, overpayment guard, reload and undo', async ({page}) => {
  await enter(page,'settlement');
  await page.locator('#start-settlement').click();
  await page.locator('#payment-options button').filter({hasText:'6,000円'}).first().click();
  const form = page.locator('#transfer-form');
  const amount = form.locator('input');
  const submit = form.locator('[type=submit]');
  await expect(amount).toHaveValue('');
  for (const value of ['0','6001','1.25']) {
    await amount.fill(value);
    await expect(submit).toBeDisabled();
  }
  await form.getByText('半分').click();
  await expect(amount).toHaveValue('3000');
  await amount.fill('1200');
  await expect(form).toContainText('4,800円');
  await submit.click();
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(page.locator('#settlement-plan')).toContainText('4,800円');
  await page.locator('summary').filter({hasText:'精算履歴'}).click();
  page.once('dialog', d=>d.accept());
  await page.locator('#transfer-history').getByText('取り消す').click();
  await expect(page.locator('#settlement-plan li').filter({hasText:'6,000円'})).toHaveCount(2);
});

test('expense is stored locally and survives a reload',async ({page})=>{
  const writes = [];
  page.on('request', r=>{ if (r.method()==='POST') writes.push(r.url()); });
  await enter(page,'settlement');
  await page.locator('#add-expense').click();
  const form=page.locator('#expense-form');
  await form.locator('[name=title]').fill('テスト夕食');
  await form.locator('[name=amount]').fill('900');
  await form.locator('[type=submit]').click();
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(page.locator('#expense-list')).toContainText('テスト夕食');
  expect(writes).toEqual([]);
});

test('narrow phone layout fits every chapter', async ({page})=>{
  await page.setViewportSize({width:320,height:700});
  await enter(page);
  for(const chapter of ['guide','bookings','settlement','phrases']){
    await page.goto('/'+chapter+'.html',{waitUntil:'domcontentloaded'});
    await expect(page.locator('.book-nav')).toBeVisible();
    await expect(page.locator('.who')).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),chapter).toBe(true);
  }
  await page.locator('.book-nav a[href*="bookings"]').click();
  await expect(page.locator('.room-key').first()).toBeVisible();
});

test('saved chapters, audio and settlement data work offline', async ({page,context})=>{
  test.setTimeout(60000);
  await enter(page);
  await page.locator('.masthead .keep').click();
  await page.locator('.save-panel .keep').click();
  await expect(page.locator('.save-panel [role=status]')).toContainText('保存しました',{timeout:40000});
  await page.evaluate(async()=>{ await navigator.serviceWorker.ready; });
  await context.setOffline(true);
  for (const chapter of ['guide','bookings','phrases','settlement']){
    await page.goto('/'+chapter+'.html',{waitUntil:'domcontentloaded'});
    await expect(page.locator('.who')).toBeVisible();
    if(chapter==='phrases'){
      const size=await page.evaluate(async()=>{
        const r=await fetch(document.querySelector('[data-audio]').dataset.audio);
        return (await r.arrayBuffer()).byteLength;
      });
      expect(size).toBeGreaterThan(44);
    }
  }
  await expect(page.locator('#start-settlement')).toBeEnabled();
});
