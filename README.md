# digital-trans-home-web-new
1
# 长治数产服务平台项目-新版框架111

## 当前分支内容按照vben文档精简框架内容   [https://doc.vben.pro/guide/introduction/thin.html]

精简版本
从 5.0 版本开始，我们不再提供精简的仓库或者分支。我们的目标是提供一个更加一致的开发体验，同时减少维护成本。在这里，我们将如何介绍自己的项目，如何去精简以及移除不需要的功能。

应用精简
首先，确认你需要的 UI 组件库版本，然后删除对应的应用，比如你选择使用 Ant Design Vue，那么你可以删除其他应用， 只需要删除下面两个文件夹即可：

```js
  apps/web-ele
  apps/web-naive
```

如果项目没有内置你需要的 UI 组件库应用，你可以直接全部删除其他应用。然后自行新建应用即可。

演示代码精简
如果你不需要演示代码，你可以直接删除的playground文件夹。

Mock 服务精简
如果你不需要Mock服务，你可以直接删除apps/backend-mock文件夹。同时在你的应用下.env.development文件中删除VITE_NITRO_MOCK变量。


# 是否开启 Nitro Mock服务，true 为开启，false 为关闭
VITE_NITRO_MOCK=false
安装依赖
到这里，你已经完成了精简操作，接下来你可以安装依赖，并启动你的项目：


# 根目录下执行
pnpm install
命令调整
pnpm dev 


应用精简
当你确定了某个应用，你还可以进一步精简：

删除不需要的路由及页面
在应用的 src/router/routes 文件中，你可以删除不需要的路由。其中 core 文件夹内，在 src/views/_core 文件夹中。

在应用的 src/router/routes 文件中，你可以按需求删除不需要的路由，如demos、vben 目录等。路由删除后，你可以删除对应的页面文件，在 src/views 文件夹中。

 1. 移除了演示、项目、关于 菜单代码
删除不需要的组件
在应用的 packages/effects/common-ui/src/ui 文件夹中，你可以删除不需要的组件，如about、dashboard 目录等。删除之前请先确保你的路由中没有引用到这些组件。
贡献者
