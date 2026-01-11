# 修改桌宠功能和样式

## 实施计划

### 1. 修改CSS样式

* 移除`.pet-state`类的`animation: float 3s ease-in-out infinite;`属性，取消上下来回动的样式

* 移除`border-radius`属性，恢复方形样式

* 移除`box-shadow`属性，恢复原本样式

* 移除`object-fit: cover;`属性，恢复原本样式

### 2. 修改拖拽逻辑

* 引入变量跟踪是否正在拖拽

* 引入变量跟踪鼠标按下的位置和时间

* 只有当鼠标移动超过一定距离或按住时间超过阈值时，才开始拖拽

* 区分点击事件和拖拽事件

* 确保按住之后拖拽，而不是点击拖拽

### 3. 优化状态管理

* 确保状态转换按照要求执行：

  * 初始状态：显示door.png

  * 点击门三次：播放door-open.mp4

  * 播放完成：显示door-person.png

  * 点击门-人两次：播放door-close.mp4

  * 播放完成：显示standing.png

  * 静置10秒：播放spring-couplet.mp4

  * 等待5秒：播放put-away-couplet.mp4

  * 播放完成：回到standing.png

* 确保静置10秒后的自动播放逻辑正确

* 确保视频播放完成后的状态转换正确

### 4. 测试所有功能

* 测试状态转换是否正确

* 测试拖拽功能是否改为按住拖拽

* 测试样式是否恢复为原本的方形

* 测试是否取消了上下来回动的样式

## 预期效果

* 桌宠初始状态显示door.png

* 点击门三次后播放door-open.mp4，播放完成后显示door-person.png保持不变直到下一个动作

* 点击门-人两次后播放door-close.mp4，播放完成后显示standing.png保持不变直到下一个动作

* 静置10秒后自动播放spring-couplet.mp4，等待5秒后播放put-away-couplet.mp4，播放完成后回到standing.png保持不变直到下一次触发静置10s

* 拖拽功能改为按住之后拖拽，区分点击事件和拖拽事件

* 取消了上下来回动的样式

* 桌宠样式恢复为原本的方形

