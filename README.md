<!--
 * @Author: weisheng
 * @Date: 2025-03-24 10:33:21
 * @LastEditTime: 2025-11-04 17:44:20
 * @LastEditors: weisheng
 * @Description: 
 * @FilePath: /sponsors/README.md
 * 记得注释
-->
# <p align="center">Sponsors 🥂🥂🥂</p>


<p align="center">🤑 如果您有意愿捐赠我、成为我的友情链接或者想要赞助位宣传，可以在本仓库联系我</p>


## 💖 赞助者感谢墙

感谢每一位支持 Wot UI 开源开发的伙伴！

<p align="center">
  <img src="./sponsors/generated/sponsors.png" alt="Wot UI 赞助者感谢墙" width="720" />
</p>

[查看可缩放 SVG 版本](./sponsors/generated/sponsors.svg) · [查看完整捐赠者名单](./sponsors/generated/donors.md)

商业赞助按已有 Platinum、Gold 等级小幅区分圆形大小（权重 4 / 3）。社区单条记录权重 1，多次公开记录适度增大圆形并显示次数（权重上限 6）。同一公开账号链接分组；没有链接的同名记录仅按展示名称聚合，不代表身份相同。不同公开账号即使同名也独立展示。原始记录全部保留，不按金额排名或推断订阅状态。

## 捐赠上榜
如果是对 [Wot UI](https://wot-ui.cn) 的捐赠，可以在捐赠后发送邮件到 1780903673@qq.com 或者通过 Github、微信群等社交平台告知要展示的捐赠者名称、留言、链接 (链接可以是您的博客、Github、个人网站、公司产品等)，如果可以，请务必留下你的 Github 用户名。

### 爱发电捐赠

<a href="https://afdian.com/a/weisheng233">https://afdian.com/a/weisheng233</a>

### 扫码捐赠

<p>
<img src="https://wot-ui.cn/weixinQrcode.jpg" width="200" height="200"  style="margin-right:30px" />
<img src="https://wot-ui.cn/alipayQrcode.jpg" width="200" height="200" />

</p>


## 🔥 友情链接
如果你的产品希望成为 [Wot UI](https://wot-ui.cn) 的友情链接，也欢迎提 [PR](https://github.com/Moonofweisheng/sponsors/pulls) 修改 [friendly.json](https://github.com/Moonofweisheng/sponsors/blob/main/sponsors/friendly.json) ，当然我们也希望 [Wot UI](https://wot-ui.cn) 也可以在你的产品主页占据一席之地。

## 🚀 赞助位

如果您财大气粗，那么可以考虑赞助我们，发送邮件到 1780903673@qq.com 联系我，将会在显眼的位置展示您的信息。

## 维护赞助者墙

使用 [SponsorKit](https://github.com/antfu-collective/sponsorkit) 的 SVG Composer、头像 Badge 与 D3 circle packing 生成聚合感谢墙，同时保留现有官网 JSON 接口和资产路径：

- `sponsors/sponsor.json`：实际商业赞助数据（不会使用 `demo` 数据）。
- `sponsors/wot-design-uni.json`：公开捐赠记录。
- `sponsors/assets/sponsor/`：原始商业赞助图片，等比缩放，不裁切 Logo。
- `sponsors/assets/donor/`：仅根据捐赠记录中明确提供的 GitHub 个人主页链接缓存公开头像；没有头像时，按公开链接或展示名称确定性生成独立的几何小头像（不代表真人形象）。
- `sponsors/generated/sponsors.svg` / `sponsors.png`：商业与社区赞助者聚合感谢墙；每个社区圆内显示昵称，长昵称紧凑换行，扫码来源前缀仅在圆内省略；SVG 保留完整名称和已有公开链接。
- `sponsors/generated/donors.md`：可读的完整公开展示名称与记录数。

Node.js 24.11+；生成中文 PNG 时需安装 Noto Sans CJK SC 等中文字体。

```bash
npm ci --ignore-scripts
npm run build:sponsors
npm test
```

如新增了公开 GitHub 主页，可选执行 `npm run refresh:avatars` 更新头像缓存后再生成。无 GitHub Token、爱发电 Token 或付费服务依赖；正常构建仅使用仓库现有数据和图片。不要提交 `.env`、付款信息或私有赞助记录。

更新 JSON 或 Logo 后，同时提交生成的 SVG/PNG。GitHub Actions `Sponsor images` 在相关 PR 检查 SVG 与数据一致，并提供生成图片下载；也可手动执行工作流。工作流只读，不自动向 main 提交或部署。
