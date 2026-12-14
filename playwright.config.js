import { defineConfig } from '@playwright/test';
const port = process.env.TEST_PORT || '8417';
const baseURL = 'http://127.0.0.1:' + port;
export default defineConfig({
  testDir: './tests', testMatch: '**/*.spec.js',
  forbidOnly: true, workers: 2, timeout: 30000,
  reporter: process.env.CI ? [['github'],['html',{open:'never'}]] : 'list',
  use: {baseURL, viewport:{width:390,height:844}, hasTouch:true, isMobile:true,
    reducedMotion:'reduce', trace:'retain-on-failure', screenshot:'only-on-failure'},
  projects: ['chromium','webkit'].map(browserName=>({name:browserName,use:{browserName}})),
  webServer: {command:'node backend/start.js', env:{PORT:port}, url:baseURL}
});
