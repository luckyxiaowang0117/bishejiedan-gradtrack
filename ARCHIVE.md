# 版本归档记录

这个文件用于记录源码版本与安装包发布的对应关系。

## 当前归档策略

- 源码归档：使用 Git 提交历史和标签管理。
- 安装包归档：建议上传到 GitHub Releases，不放进源码仓库。
- 数据归档：数据库文件单独备份，不纳入 Git。

## 已发现的历史构建版本

| 版本 | 构建产物 | 时间 |
| --- | --- | --- |
| 1.0.0 | `接单管理助手-1.0.0-arm64.dmg` | 2026-02-28 |
| 1.0.0 | `接单管理助手 Setup 1.0.0.exe` | 2026-03-20 |
| 2.0.0 | `接单管理助手 Setup 2.0.0.exe` | 2026-04-11 |
| 2.1.0 | `接单管理助手 Setup 2.1.0.exe` | 2026-04-12 |
| 3.0.0 | `接单管理助手 Setup 3.0.0.exe` | 2026-04-13 |
| 4.0.0 | `接单管理助手 Setup 4.0.0.exe` | 2026-04-13 |
| 4.1.0 | `接单管理助手 Setup 4.1.0.exe` | 2026-04-18 |
| 4.2.0 | `接单管理助手 Setup 4.2.0.exe` | 2026-04-19 |
| 4.3.0 | `接单管理助手 Setup 4.3.0.exe` | 2026-04-20 |
| 5.0.0 | `接单管理助手 Setup 5.0.0.exe` | 2026-04-20 |
| 5.1.0 | `接单管理助手 Setup 5.1.0.exe` | 2026-04-20 |
| 5.2.0 | `接单管理助手 Setup 5.2.0.exe` | 2026-04-20 |
| 5.8.0 | `接单管理助手 Setup 5.8.0.exe` | 2026-06-23 |
| 5.9.0 | `接单管理助手 Setup 5.9.0.exe` | 2026-06-23 |
| 6.1.0 | `接单管理助手 Setup 6.1.0.exe` | 2026-08-24 |
| 6.2.0 | `接单管理助手 Setup 6.2.0.exe` | 2026-10-12 |
| 6.3.0 | `接单管理助手 Setup 6.3.0.exe` | 2026-10-12 |
| 6.4.0 | `接单管理助手 Setup 6.4.0.exe` | 2026-10-12 |
| 6.4.1 | `接单管理助手-6.4.1-arm64.dmg` | 2026-11-11 |
| 6.4.1 | `gradtrack-setup-6.4.1.exe`（Windows x64） | 2026-11-11 |
| 6.5.0 | `接单管理助手-6.5.0-arm64.dmg` | 2026-11-20 |
| 6.5.1 | `gradtrack-6.5.1-arm64.dmg`（macOS Apple 芯片版） | 2026-11-20 |
| 6.5.2 | `gradtrack-6.5.2-arm64.dmg`（macOS Apple 芯片版） | 2026-11-20 |
| 6.5.4 | `gradtrack-6.5.4-arm64.dmg`（macOS Apple 芯片版） | 2026-11-20 |
| 6.5.5 | `gradtrack-6.5.5-arm64.dmg`（macOS Apple 芯片版） | 2026-12-01 |
| 6.5.6 | `gradtrack-6.5.6-arm64.dmg`（macOS Apple 芯片版） | 2026-12-04 |
| 6.5.7 | `gradtrack-6.5.7-arm64.dmg`（macOS Apple 芯片版） | 2026-12-05 |
| 6.5.7 | `gradtrack-setup-6.5.7.exe`（Windows x64） | 2026-12-05 |

## 6.5.7 更新说明

- 「本人收益」纳入当前账号统计范围内的全部订单，统一预计收益和实际净额计算，并提供独立明细弹窗。
- 安装包和完整说明见 [v6.5.7 GitHub Release](https://github.com/luckyxiaowang0117/bishejiedan-gradtrack/releases/tag/v6.5.7)。

## 6.5.6 更新说明

- 右侧订单详情支持点击题目复制全文，短题目充分利用可用空间，长题目自然换行。
- 安装包和完整说明见 [v6.5.6 GitHub Release](https://github.com/luckyxiaowang0117/bishejiedan-gradtrack/releases/tag/v6.5.6)。

## 6.5.5 更新说明

- 右侧订单信息区显示当前一份备注，支持新增、编辑和清空。
- 备注通过现有订单同步流程跨设备传递，后台保留版本关系，防止旧同步记录恢复已清空的备注。
- 安装包和完整说明见 [v6.5.5 GitHub Release](https://github.com/luckyxiaowang0117/bishejiedan-gradtrack/releases/tag/v6.5.5)。

## 6.5.4 更新说明

- 新增左侧账号栏、快捷切换和「账号与登录」设置。
- 按账号保存项目根目录和 Syncthing 同步目录，独立记录同步状态。旧目录确认归属后启用，已有订单文件留在原处。
- 安装包和完整说明见 [v6.5.4 GitHub Release](https://github.com/luckyxiaowang0117/bishejiedan-gradtrack/releases/tag/v6.5.4)。

## 6.5.2 更新说明

- 登录与注册新增「轨道环」动态背景，适配浅色、深色和系统「减少动态效果」设置。
- 安装包和完整说明见 [v6.5.2 GitHub Release](https://github.com/luckyxiaowang0117/bishejiedan-gradtrack/releases/tag/v6.5.2)。

## 6.5.1 更新说明

- 接单人结算可按关联处理人展开订单。本人收益纳入本人接单或本人处理的订单，默认折叠逐笔明细。
- 精简数据统计页图表，提高浅色与深色模式下本人收益明细文字的可读性。
- 安装包和完整说明见 [v6.5.1 GitHub Release](https://github.com/luckyxiaowang0117/bishejiedan-gradtrack/releases/tag/v6.5.1)。

## 6.5.0 更新说明

- 新增浅色与深色切换、优化订单列表和详情布局，修复「本人」结算与周明细。
- 安装包和完整说明见 [v6.5.0 GitHub Release](https://github.com/luckyxiaowang0117/bishejiedan-gradtrack/releases/tag/v6.5.0)。

## 6.4.1 更新说明

- macOS arm64 安装包支持 Apple Silicon，验证了隔离数据库下的 Windows 历史事件恢复、附件路径转换和重启读库。
- 新建订单按编号生成独立目录。改名和删除保护仍有其他订单引用的目录，设置页支持预览和拆分共享空目录。
- macOS arm64 DMG 和 Windows x64 NSIS 安装程序通过 [GitHub Releases](https://github.com/luckyxiaowang0117/bishejiedan-gradtrack/releases/tag/v6.4.1) 归档。

## 6.4.0 更新说明

- 默认服务编码改为按类型分别配置，替代统一业务简写覆盖设置；保留固定前缀和已有订单编号。
- 六个历史输入字段支持移除单条建议，隐藏状态持久保存，成功新建使用该值的订单后恢复建议。
- Windows 安装包：`接单管理助手 Setup 6.4.0.exe`，配套文件为同名 `.blockmap` 和 `latest.yml`，安装包按现有仓库方式使用 Git LFS 归档。

## 建议发布流程

1. 开发完成后更新 `package.json` 中的 `version`。
2. 运行打包命令生成安装包。
3. 提交代码并创建 Git 标签，例如 `v4.2.1`。
4. 在 GitHub Releases 中创建同名发布，把安装包作为附件上传。
5. 在本文件补充一条版本记录。
