# 潮汐大道 · 潮线告急

在微缩城市里切换三名队员，守住中继站。八张地图都能直接进入，也可以从第一波一路打到母机决战。支持第一人称和越肩视角。

**[在线试玩](https://hurrygoooodjob.github.io/tidewatch-avenue/)**　·　[第一波街口](https://hurrygoooodjob.github.io/tidewatch-avenue/?wave=1&perch=ground)　·　[藏经阁二楼](https://hurrygoooodjob.github.io/tidewatch-avenue/?wave=3&room=window)　·　[第八波母机](https://hurrygoooodjob.github.io/tidewatch-avenue/?wave=8)　·　[楼层图](https://hurrygoooodjob.github.io/tidewatch-avenue/楼层图.html)

![第一波，星灯枪手在街口等待霜弦射手的冷冻弹](assets/first-wave.jpg)

## 手机版 · v11

手机打开同一链接就会显示触控操作，推荐横屏。用电脑查看触控布局可打开[手机界面预览](https://hurrygoooodjob.github.io/tidewatch-avenue/?touch=1)。

| 区域 | 玩法 |
| --- | --- |
| 左下 | 推摇杆移动，轻推慢走，松手停止。也可从左下空白处拖出摇杆 |
| 右侧 | 滑动转向。按住射击连续开火，拖动跟枪。点对敌重新对准目标 |
| 右下 | 点跳跃登高或翻窗。推着摇杆点闪避可以选方向，金色提示时闪避可强化反击 |
| 四个技能 | 按住预瞄，拖动修正，松手施放。拖到红色取消区再松手可撤回 |
| 队员与机关 | 点左上队员换人。点冰援请求冷冻弹，点旁边的机关按钮支援。金币旁的加号亮起时可选技能升级 |
| 视野与设置 | 按住右上小地图俯瞰，点相机切换视角。暂停后可调整战斗按钮不透明度、转向灵敏度和施法方式 |

**第一波冰光连携**　选择街面开战，按住最右边的「昼耀」，瞄准重甲机，等青色的「松开 昼耀」出现再抬手。遇到侧翼增援就点「路口电网」。

## 电脑端操作

在选关页拖动旋转地图，点屋顶选择落点。按 **Enter** 开战，按住 **R** 对准重甲机，等青色提示亮起再松手，接上队友的冷冻弹。敌人从两侧逼近时，按 **X** 启动路口电网。

你命中的敌人血条两端会出现青色短线，队友对它的伤害提高 25%。母机本体需要先破坏双翼，再集中攻击核心。

| 操作 | 默认按键 |
| --- | --- |
| 移动与环顾 | WASD 移动，方向键或右键拖动转向。锁定鼠标后可直接环顾 |
| 攻击与瞄准 | 左键或 I 射击，F 对准可见目标 |
| 切换队员 | 1 星灯枪手，2 霜弦射手，3 岚羽击手 |
| 技能 | Q、Shift、E、R 按住预瞄，松开释放，右键取消。U 加技能键升级 |
| 跳跃和闪避 | 空格跳跃或翻窗，C 翻滚，J 跳向推荐屋顶，L 和 K 上下楼 |
| 配合与机关 | G 请求冷冻弹，X 启动本关机关，按住 Tab 俯瞰战场 |
| 视角与界面 | V 切换视角，Z 调整越肩位置，N 精简界面，M 静音 |
| 暂停与选关 | P 或 Esc 暂停，O 打开战前部署。暂停页可改键或切换经典点地模式 |

## 本地运行与维护

使用支持 WebGL 2 的现代浏览器。手机默认采用流畅画质，暂停后可切到精细画质。下载项目后可直接打开 `index.html`，也可以在仓库根目录执行 `python3 -m http.server 8000 --bind 127.0.0.1`，在浏览器访问本机 8000 端口。点击页面或按键后，浏览器才会开启音效。

- [src](src/) 包含场景、角色、战斗、声音和界面源码。[vendor](vendor/) 包含运行依赖与许可。
- 用 Python 3 执行 `python3 -B build.py` 生成独立游戏页。无需安装第三方 Python 包。
- 若修改了建筑或楼层，用 Node.js 22.12 或更新版本执行 `node plans.cjs` 更新楼层图。两份网页需要放在同一目录。
- GitHub Pages 使用 main 分支根目录。修改后请一并提交相应构建成品。

## 来源与许可

项目基于 [Cinderwatch](https://github.com/kevintngo/cinderwatch) 改造，沿用其 [MIT 许可](vendor/LICENSE-cinderwatch.txt)。使用 [Three.js](vendor/LICENSE-three.txt) 和 [Fusion Pixel Font](vendor/FONT-LICENSES.txt)。相应声明随独立游戏页保留。
