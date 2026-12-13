// 产生叠号的 SideStore / AltStore 源（sidestore/diehao.json）
// 用法：node sidestore/build-source.mjs
// 从叠号官方发布的 latest.json 读取最新 IPA 的版本、大小与 sha256。
import { writeFile } from 'node:fs/promises';

const REPO = 'ldjx7/multi-agent-account-manager';
const RAW = `https://raw.githubusercontent.com/${REPO}/main`;
const OUT = new URL('./diehao.json', import.meta.url);

const res = await fetch(`https://github.com/${REPO}/releases/latest/download/latest.json`);
if (!res.ok) throw new Error(`读取 latest.json 失败：HTTP ${res.status}`);
const latest = await res.json();
const ipa = latest.platforms?.ios;
if (!ipa?.url) throw new Error('latest.json 里没有 iOS 安装包');

const icon = `${RAW}/src-tauri/icons/ios/AppIcon-512@2x.png`;
const date = latest.pub_date.slice(0, 10);
const desc =
  'AI 助手多账号隔离与快速切换工具：Muse、Hark、Cue、小豆、ChatGPT Dot 原生直连，' +
  '支持自定义网页站点、OpenAI 兼容 API 与多账号群聊协作。\n\n' +
  '未签名 IPA，由 SideStore 用你的 Apple ID 自签安装。账号隔离需 iOS 17 以上。\n' +
  `项目主页：https://github.com/${REPO}`;

const source = {
  name: '叠号 非官方源',
  identifier: 'io.github.kenxtbecdi7690.diehao',
  subtitle: '叠号 iOS 安装包',
  description: `自动从 ${REPO} 的 GitHub Releases 生成，非原作者维护。`,
  iconURL: icon,
  website: `https://github.com/${REPO}`,
  tintColor: '#4A6CF7',
  apps: [
    {
      name: '叠号',
      bundleIdentifier: 'com.ldjx.accountmanager',
      developerName: 'ldjx7',
      subtitle: 'AI 助手多账号管理',
      localizedDescription: desc,
      iconURL: icon,
      tintColor: '#4A6CF7',
      category: 'utilities',
      screenshots: [
        `${RAW}/docs/screenshots/android-muse-accounts.png`,
        `${RAW}/docs/screenshots/android-muse-chat.png`,
      ],
      versions: [
        {
          version: latest.version,
          buildVersion: latest.version,
          date,
          localizedDescription: latest.notes,
          downloadURL: ipa.url,
          size: ipa.size,
          sha256: ipa.sha256,
          minOSVersion: '17.0',
        },
      ],
      // 旧版 SideStore 读取的字段
      version: latest.version,
      versionDate: date,
      versionDescription: latest.notes,
      downloadURL: ipa.url,
      size: ipa.size,
      appPermissions: {
        entitlements: [],
        privacy: {
          NSCameraUsageDescription: '用于扫描局域网同步二维码，快速导入账号与登录态',
          NSLocalNetworkUsageDescription: '用于局域网多端加密同步账号与登录态',
          NSMicrophoneUsageDescription: '用于在 AI 助手页面中进行实时语音对话',
        },
      },
    },
  ],
  news: [],
};

await writeFile(OUT, JSON.stringify(source, null, 2) + '\n');
console.log(`已写入 ${OUT.pathname}：叠号 v${latest.version}（${ipa.size} 字节）`);
