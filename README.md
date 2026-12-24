# World 产品地图

[线上版本](https://heliannuits.me/world-product-map/) · [World 插件](https://github.com/Prism-Shadow/penguin-harness-im-connector)

六个章节演示消息路由、收发、扩展、接入和插件生命周期。总览图在桌面从左向右阅读，在手机上从上向下阅读。选中节点可查看相邻路径并跳转到对应专题。手机还可切换到列表，逐步查看场景。扩展示例只展示触发、授权和执行机制，具体指令与业务规则由用户定义。所有演示使用静态示例数据，不连接机器人，也不会真正发送消息、调用模型或执行审批。

## 本地预览

在仓库根目录启动任意静态服务器，例如运行 `python -m http.server 4173 --bind 127.0.0.1`。访问 [总览](http://127.0.0.1:4173/#overview)、[自定义指令](http://127.0.0.1:4173/#overview/sim-command) 或 [首次接入](http://127.0.0.1:4173/#onboarding/ob-day0)。

## 更新内容

- `content.js` 注册页面。保留已有的页面和场景 ID，分享链接使用 `#页面ID/场景ID`。
- `pages/*.js` 中的 `zones` 和 `nodeDetails` 同时驱动两种布局。`simulations` 定义场景路径，`steps` 决定播放顺序。`pages/platforms.js` 在总览和收发四象限之间共享。
- 总览的连线以节点 ID 定义，`flow.js` 根据实际布局计算端点。其余页面保留手工布线，`diagram-helpers.js` 从绝对坐标 M、L、H、V 识别端点并绘制圆角。
- 此版核对了 World 主分支 `dbbc0ca` 的实现。更新能力描述时，同步核对 `src/transports`、`src/capabilities/manifests` 和相关测试。`problems[].source` 指向插件仓库中的文件，源码版本在 `app.js` 的 `upstream` 中指定。
- 使用 Node.js 24 或更高版本运行 `node --test`，检查路由 ID、节点、连线、场景步骤、对照表列数和交互状态。发布前在桌面和手机宽度检查自动播放、展开说明、主题切换及浏览器返回。

## 架构视图

[九层关系图](http://127.0.0.1:4173/#lifecycle/l4) 将选中的层放在中心。实线指向它直接引用的层，虚线从引用它的层出发。[依赖矩阵](http://127.0.0.1:4173/#lifecycle/l4/matrix) 同时标出规范允许但源码暂未使用的引用。切换视图时保留选中层。

[消息八步](http://127.0.0.1:4173/#lifecycle/step-3) 与 [扩展钩子](http://127.0.0.1:4173/#lifecycle/onCommand) 展示运行时的分支和提前结束条件。[插件生命周期](http://127.0.0.1:4173/#lifecycle/host) 展示资源的初始化和回收。

`pages/architecture.js` 中的 `allowed` 对应插件仓库 `docs/world-product-modeling.md` 第六节的依赖表，`imports` 为核对版本的静态快照。运行 `node check-architecture.mjs ../penguin-harness-im-connector` 可复核显示的引用和源码行号，脚本读取插件工作副本已安装的 TypeScript，不参与站点运行。

检查范围为九个目录中 TypeScript 文件的相对模块引用，包括类型、再导出和可静态识别的导入。宿主包、生成的仓库根目录资源、运行时 HTTP 调用、层内循环及行为约束需要另行检查。升级插件时应同时复核两份规范、矩阵与示例。

## 架构交互演示

| 场景 | 操作 | 可观察结果 |
| --- | --- | --- |
| [并发调度](http://127.0.0.1:4173/#lifecycle/queue) | 切换两个群的会话绑定，追问或中止 | 时间轴按会话排队，追问改变回复目标，中止释放下一项 |
| [权限隔离](http://127.0.0.1:4173/#lifecycle/access) | 切换发起者、工具策略、扩展隔离级别和审批入口 | 工具守卫与扩展权限分别变化，公开群无法批准合并 |
| [故障恢复](http://127.0.0.1:4173/#lifecycle/recovery) | 触发连续失败，切换健康版本和离线消息数量 | 查看回滚、停用、消息水位和群聊补发结果 |

`scenarios.js` 保存演示状态和规则，`labs.js` 渲染视图。耗时、版本号和消息均为示例。权限示例关闭可信主人自动审批，工具放行只表示通过 World 层的检查。离线示例采用已绑定群的被动回复规则。
