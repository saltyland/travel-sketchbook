import { decal } from '../shared/book.js';
import { speech } from '../shared/speech.js';
const {listen,stopPlayback,tracksIn,makePlayer}=speech;
document.querySelectorAll('.phrase-section:not(.photo-credits)').forEach((s,i)=>{
  const label=s.querySelector('h2');
  label.insertAdjacentHTML('afterbegin',decal(['soup','tea','case','rail','lantern'][i]));
});
for(const section of document.querySelectorAll('.phrase-section:not(.photo-credits)')){
  const tracks = tracksIn(section);
  if(!tracks.length) continue;
  const heading = section.querySelector('h2');
  heading.after(makePlayer(tracks,'続けて聞く','listen-all'));
}
// Local phrase index. Scoring prefers names, then readings and intent, then spelling neighbors.
(() => {
  const nav = document.querySelector('.phrase-index');
  if (!nav) return;
  const fold = text => text.normalize('NFKC').toLowerCase()
    .replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0)-96))
    .replace(/[\sー・、。！?？!〜～.,-]/gu,'');
  const loose = s => s.normalize('NFD').replace(/[\u3099\u309a]/g,'')
    .replace(/[ぁぃぅぇぉゃゅょっ]/g,c=>'あいうえおやゆよつ'['ぁぃぅぇぉゃゅょっ'.indexOf(c)]);
  const aliases = `だんびん ダンピン たまご 卵焼き 玉子 クレープ 台湾朝食 danbing
とうにゅう どうじゃん どーじゃん ソイミルク 大豆 あったかい 豆乳 ミルク soymilk
ようてぃあお ゆうてぃあお あげぱん 中華揚げパン 油条 ドーナツ
しゃおびん しゃおぴん ごまぱん 胡麻 パン 焼餅
にくまん ろうばお ぶたまん 豚まん 包子 蒸しパン 豚肉
おにぎり ふぁんとぅあん おむすび 飯団 もち米 ご飯 ごはん
るーろーはん るろうはん るーろうふぁん るーろーふぁん 魯肉飯 ルーロー飯 豚肉 ぶた 丼 ご飯 ごはん 煮込み luroufan
じーろーはん ちーろーはん じーろーふぁん 鶏肉飯 鳥肉 とりにく チキン ご飯 ごはん 丼
ぎゅうにくめん にゅうろうめん にゅーろーめん 牛肉面 ぎゅうにく 牛肉 ビーフ ラーメン 中華そば ヌードル めん スープ
ぱいこーはん ぱいくーはん パーコー 排骨 カツ とんかつ 豚肉 ご飯 ごはん お弁当
えびちゃーはん 海老 エビチャーハン やきめし 焼き飯 炒めご飯 ごはん 海鮮
わんたん わんたんすーぷ 雲呑 スープ 汁物 点心 あったかい
くうしんさい くうしんさいいため 青菜 野菜 やさい 葉物 炒め物
さかなだんご つみれ 魚 すり身 スープ 団子 汁物 海鮮
しょうろんぽう しょうろんぽー しゃおろんばお しゃおろんぱお 小龍包 小笼包 ショーロンポー 肉汁 点心 蒸し餃子 dumpling xiaolongbao
ばーわん ばわん ろうゆえん 肉圓 こうじ べにこうじ にくだんご 肉団子 豚肉 九份
あげい あーげい あーげー 厚揚げ あつあげ はるさめ 春雨 豆腐 淡水
こしょうもち こしょうぱん ふーじゃおびん 胡椒 コショウ 肉まん 豚肉 パン
かきおむれつ おあちぇん 蚵仔 牡蠣 カキ 海鮮 たまご 玉子 卵 お好み焼き
ぎょうざ ぎょーざ やきぎょうざ 餃子 ギョウザ ギョーザ ぐおてぃえ 点心
からあげ から揚げ いえんすーじー 唐揚げ フライドチキン 鶏肉 とりにく 揚げ物
じーぱい じーぱー だーじーぱい だーじーぱー 大鶏排 チキンカツ からあげ 唐揚げ 鶏肉 とりにく 揚げ物
そーせーじ しゃんちゃん 腸詰め ウインナー 豚肉 串焼き
しゅうどうふ ちょうどうふ 臭い豆腐 くさい とうふ 揚げ豆腐
やきとうもろこし とうきび コーン 焼きもろこし 串焼き
ねぎぱい つぉんようぴん つぉんよーびん ねぎもち 葱油餅 ネギ 餅 パン
まんごーかきごおり かきごうり かきごーり かき氷 かきこおり カキ氷 氷菓 マンゴー 芒果 まんぐおびん 雪花冰 ふわふわ アイス 冷たい フルーツ 果物 mango
とうふぁ とーふぁ どうふぁ とうふぁー とうか 豆腐 とうふ 豆乳プリン 甘い 大豆
ぱいなっぷるけーき ふぉんりーすー 鳳梨 パイン 焼き菓子 みやげ 土産 お菓子
たろいも たろいもだんご ゆーゆえん いも 芋団子 もちもち 白玉 九份
あずき ぜんざい おしるこ お汁粉 小豆 あんこ スープ あたたかい
さつまいもぼーる さつまいも でぃーぐあちょう 芋 いも ドーナツ もちもち 揚げ物 夜市
たぴおかみるくてぃー タピオカ 珍珠奶茶 ちんじゅないちゃ たぴおかみるくてぃ 紅茶 お茶 おちゃ ミルクティー boba bubbletea
りょくちゃ おちゃ お茶 緑茶 グリーンティー 台湾茶 tea
すいかじゅーす 西瓜 すいか ジュース フルーツ 果物
ぱぱいやみるく ぱぱいあ パパイヤ ジュース フルーツ 果物 牛乳 スムージー
ひとつ 一つ 1個 1人前 一人分 これください お願い 注文
ふたつ 二つ 2個 2人前 二人分 注文
みっつ 三つ 3個 3人前 三人分 注文
あさり 貝 貝類 かい 食材 アレルギー 材料 入ってる
いくら ねだん 値段 価格 料金 金額 お金 なんえん
てんない ここで食べる イートイン 店で
もちかえり おもちかえり 持ち帰る もちかえる ていくあうと テイクアウト おみやげ 外帯
おかいけい かいけい レジ お勘定 おかんじょう 支払い はらう 精算 お金 チェック
にほんご めにゅー お品書き 読めない
からくしないで 辛くない からい 辛さ 唐辛子 激辛 抜き
かーど クレカ クレジットカード しはらい キャッシュレス 支払い カード払い
むとう あまくない 砂糖なし 甘さ 甘さ控えめ さとうぬき ドリンク
こおり 氷少なめ こおりすくなめ 冷たい ドリンク
ぱくちーぬき 香菜 コリアンダー なし 抜き 苦手
とりざら お皿 小皿 器 シェア 分ける おわん
わりかん べつべつ 別会計 割り勘 割勘 精算 支払い
ならぶ 行列 待ち時間 順番 まつ
よやく ちぇっくいん 受付 フロント 泊まる
にもち あずけたい 荷物預かり にもつをあずけたい スーツケース すーつけーす 預ける 預けたい チェックイン前
ちょうしょく あさごはん 朝ご飯 朝食予約 あした
ちょうしょく あさごはん 朝ご飯 なんじ 時間
ちぇっくあうと 退出 宿を出る
かぎ 鍵 るーむきー カードキー 追加 部屋
にもち あずけたい 荷物預かり スーツケース 預ける 預けたい チェックアウト後
わいふぁい wifi ワイファイ パスワード インターネット ネット 接続
まちあわせ 集合 かいさつ 駅 えき 合流
えき ちかてつ 地下鉄 電車 捷運 メトロ 乗り場 どこ
ばす バス停 きゅうふん きゅうふん行き 九分 九份 行き方
たくしー 住所 じゅうしょ ここまで 行きたい 運転手 乗車
くうこう とうえん 桃園 ターミナル 飛行機 タクシー 空港まで
といれ おてあらい お手洗い 便所 化粧室 洗面所 どこ toilet wc
ゆうゆうかーど イージーカード easycard ICカード ちゃーじ 入金 交通系
おりる 降りる 降車 乗り換え 何駅 えき 電車 地下鉄
しゅうでん 最終電車 最終バス 終バス なんじ 時間 電車
たくしー とめて 降ろして ここで降りる 停車
こんにちは にーはお おはよう こんばんは やあ ニーハオ
ありがとう ありがと しぇいしぇい 感謝 お礼 どうも 謝謝
すいません すみません ごめんなさい 失礼 呼ぶ 謝る
ゆっくり もう一度 聞き取れない はなす 話す
にほんご 日本人 日本語通じる ことば 通訳 困った
しゃしん しゃしんとって 撮影 記念写真 カメラ 撮ってください
しゃしん 撮影 カメラ 撮っていい 撮影許可
かいて 書く メモ 筆談 文字`.split('\n');
  const groups = [
    ['朝食 朝ご飯 朝ごはん あさごはん ちょうしょく',0,5],
    ['白米 お米 ライス ごはん ご飯 どんぶり',5,7,9,10],
    ['お肉 にく 肉料理 おにく',6,9,4,14,15,17,19,20,21,22],
    ['野菜 やさい サラダ 青菜',12,12,24,25],
    ['台湾料理 人気 定番 おすすめ 名物',6,6,8,14,17,18,26,32],
    ['麺類 めんるい 麺 スープ 汁物 あたたかい',8,8,11,13],
    ['点心 てんしん 飲茶 やむちゃ',14,17,0,4,19],
    ['夜市 屋台 市場 屋台料理 よいち やたい 食べ歩き',17,25,15,16,31],
    ['甘い 甘いもの あまい あまいもの スイーツ おやつ デザート おかし',26,31,32],
    ['冷たい つめたい 冷たいもの つめたいもの ひんやり アイス',26,27,29,32,33,34,35],
    ['飲み物 飲物 のみもの ドリンク 飲みたい',32,35,1,47,48],
    ['飲食店 注文 ちゅうもん レストラン お店 食事',36,45,49,50,52],
    ['会計 かいけい お金 おかね 支払 しはらい お勘定',40,40,43,46,51],
    ['ホテル ほてる 宿 やど 宿泊 フロント',53,60],
    ['移動 いどう 交通 乗り物 道案内',61,70],
    ['電車 でんしゃ 駅 えき MRT 地下鉄 鉄道',61,62,67,68,69],
    ['挨拶 あいさつ 会話 言葉 基本',71,78]
  ];
  const cards = [...document.querySelectorAll('.phrase-section .phrase-card[data-pronounce]')];
  const sections = [...document.querySelectorAll('.phrase-section:not(.photo-credits)')];
  const entries = cards.map((card,i)=>{
    const name=card.querySelector('.phrase-label span:last-child').textContent;
    const topics=groups.filter(([,a,b,...others])=>(i>=a&&i<=b)||others.includes(i));
    const names=[name,card.dataset.pronounce].map(fold);
    const words=(aliases[i]||'').split(' ').map(fold).filter(Boolean);
    const context=topics.flatMap(([s])=>s.split(' ').map(fold));
    if(i<36)context.push('料理','食べ物','たべもの','りょうり');
    return {card,i,names,words,topics,context,rough:[...names,...words].map(loose)};
  });
  function close(a,b){
    // Levenshtein with adjacent transpositions.
    const limit=a.length>=6?2:1;
    if(a.length<3 || b.length<3 || Math.abs(a.length-b.length)>limit)return false;
    const rows=[Array.from({length:b.length+1},(_,i)=>i)];
    for(let i=1;i<=a.length;i++){
      const row=rows[i]=[i];
      for(let j=1;j<=b.length;j++){
        row[j]=Math.min(row[j-1]+1,rows[i-1][j]+1,rows[i-1][j-1]+Number(a[i-1]!==b[j-1]));
        if(i>1&&j>1&&a[i-2]===b[j-1]&&a[i-1]===b[j-2])row[j]=Math.min(row[j],rows[i-2][j-2]+1);
      }
    }
    return rows[a.length][b.length]<=limit;
  }
  function score(e,q){
    if(e.names.includes(q))return 110;
    if(e.words.includes(q))return 96;
    if(e.names.some(s=>s.includes(q)))return 92;
    if(e.words.some(s=>s.includes(q)))return 83;
    if(e.context.includes(q))return 72;
    if(q.length>1&&e.context.some(s=>s.includes(q)))return 66;
    const l=loose(q);
    if(q.length>=3&&e.rough.some(s=>s.includes(l)))return 62;
    if(e.rough.some(s=>close(l,s)))return 53;
    return 0;
  }

  const box=document.createElement('section');
  box.className='word-finder';box.id='find';
  box.innerHTML=`<form role="search"><label for="word-query">日本語で探す</label>
    <div class="finder-input"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>
    <input id="word-query" type="search" maxlength="64" autocomplete="off" enterkeyhint="search" placeholder="料理名、読み方、伝えたいこと">
    <button type="button" hidden aria-label="検索をクリア">×</button></div></form>
    <div class="word-tips"></div><p role="status" aria-live="polite"></p><div class="word-results"></div>`;
  nav.before(box);
  const input=box.querySelector('input'), clear=box.querySelector('button'), tips=box.querySelector('.word-tips');
  const results=box.querySelector('.word-results'),status=box.querySelector('[role=status]');
  function pick(q){input.value=q;render();input.blur()}
  for(const q of ['かき氷','小籠包','甘いもの','持ち帰り','トイレ']){
    const chip=document.createElement('button');chip.type='button';chip.textContent=q;
    chip.onclick=()=>pick(q);tips.append(chip);
  }
  function show(title,items){
    if(!items.length)return;
    const section=document.createElement('div');section.className='phrase-section';
    const h=document.createElement('h2');h.textContent=title;section.append(h);
    let grid,food;
    for(const e of items){
      if(food!==(e.i<36)){
        food=e.i<36;grid=document.createElement('div');
        grid.className='phrase-grid'+(food?' food-grid':'');section.append(grid);
      }
      const card=e.card.cloneNode(true);card.hidden=false;card.setAttribute('aria-pressed','false');
      card.onclick=()=>listen(card,[card]);grid.append(card);
    }
    results.append(section);
  }
  function render(){
    stopPlayback();
    const terms=input.value.trim().split(/[\s、,]+/).map(fold).filter(Boolean);
    clear.hidden=!input.value;results.replaceChildren();
    for(const s of [nav,...sections])s.hidden=!!terms.length;
    tips.hidden=!!terms.length;status.textContent='';
    if(!terms.length)return;
    const ranked=entries.map(e=>{
      const scores=terms.map(q=>score(e,q));
      return {...e,points:scores.every(Boolean)?scores.reduce((a,b)=>a+b,0)/terms.length:0,partial:Math.max(...scores)};
    }).sort((a,b)=>b.points-a.points||a.i-b.i);
    const direct=ranked.filter(e=>e.points>=66);
    const near=ranked.filter(e=>e.points>0&&e.points<66);
    const main=direct.length?direct:near;
    const topics=new Set(main.slice(0,3).flatMap(e=>e.topics));
    const extra=ranked.filter(e=>!e.points&&(e.partial>=66||e.topics.some(g=>topics.has(g))))
      .sort((a,b)=>b.partial-a.partial||b.topics.filter(g=>topics.has(g)).length-a.topics.filter(g=>topics.has(g)).length).slice(0,6);
    const related=[...(direct.length?near:[]),...extra].slice(0,8);
    status.textContent=main.length?main.length+'件の候補':related.length?'一部の言葉が一致しました。':'見つかりませんでした。短い言葉や別の読み方で探してみてください。';
    if(!main.length&&!related.length)tips.hidden=false;
    show(direct.length?'検索結果':'もしかして',main);
    show('関連する候補',related);
  }
  input.addEventListener('input',render);
  input.addEventListener('focus',()=>{
    if (window.innerWidth<700) requestAnimationFrame(()=>box.scrollIntoView({block:'start',behavior:'instant'}));
  });
  clear.onclick=()=>{pick('');input.focus()};
  box.querySelector('form').onsubmit=e=>{e.preventDefault();input.blur()};
  window.addEventListener('hashchange',()=>{if(input.value)pick('')});
})();
