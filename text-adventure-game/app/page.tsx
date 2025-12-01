"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Save, Home, RotateCcw } from "lucide-react"

interface GameChoice {
  text: string
  nextScene: string
  condition?: string
  isInvestigation?: boolean
}

interface GameScene {
  id: string
  text: string[]
  textColor?: string
  image?: string
  choices: GameChoice[]
  isRead?: boolean
  isInvestigation?: boolean
  showAllAtOnce?: boolean
}

const gameData: Record<string, GameScene> = {
  start: {
    id: "start",
    text: [
      "致玩家：这只是个虚构的故事，不是真实的生活。祝您游戏愉快 ;-)",
      "你是一位母亲。几周前你的大女儿坠楼身亡了，在一个其独自在家的夜晚。",
      "由于门锁阳台皆完好，屋内没有打斗痕迹，阳台也只有她一人的单向脚印……",
      "警方很快便以意外的结果结束了调查。",
      "这你当然不相信。一个聪明，听话，钢琴十级，前不久中考结束后还被几个市重点抢着要的女孩怎么可能会意外身亡？",
      "你做了她十五年的母亲，你太了解她了。",
      "她善解人意，她热衷于钢琴，她学习努力又上进，她总是能快速和新朋友打成一片——她除了有点自卑以外什么缺点也没有。",
      "……事情已经过去了两周，你也逐渐从悲伤中走了出来。",
      "于是你决定整理你女儿的遗物，看看在其中是否能找到些嫌疑犯的蛛丝马迹。",
      "这不难，大女儿真正意义上的私人物品只集中在她与弟弟公用的卧室中：",
      "一张堆满学习资料的带抽屉书桌，一张粉色带花的简易单人床，一个一人多高的书架，还有她放在阳台的手机。",
    ],
    choices: [
      { text: "查看卧室", nextScene: "bedroom" },
      { text: "查看手机", nextScene: "phone" },
    ],
  },
  phone: {
    id: "phone",
    text: [
      "你从口袋中拿出了她的手机。那是她第一部手机，是你用旧后给她的。",
      "当然，如果不是因为联系起来实在麻烦，你永远都不会让她拥有手机的。",
      "因为你坚信手机上的游戏或者其他什么东西会毁了她的一生。",
      "尽职尽责的你每周都会拿来仔细检查一遍，以确定她没有走上歪门邪道。",
      "果不其然，第一次检查时你在相册里看到了一张动画片小人的画，这使你非常生气。",
      "正当你忍了几天终于憋不住，准备揪着这事和女儿理论理论时，你又查了一遍她的手机。",
      "她看起来已经认识到错误了。",
      "相册里剩下几张读书笔记，音乐里存着几首经典钢琴曲，微信里为数不多的聊天记录都是在和同学讨论难题。",
      "而且整个手机里找不到一丁点游戏的影子。",
      "于是你消了气，开心的将其放回原位，在内心暗暗夸奖那孩子的乖巧。",
      "之后的检查，再没出过任何问题。",
      "……五分钟后，手机缓缓开启。",
      "开启后的界面让你愣了愣——它已经被格式化了。",
      "相册，音乐，短信，电话……所有软件中都空无一物。",
      "你烦躁不安，最后打开了备忘录：",
    ],
    choices: [{ text: "查看备忘录", nextScene: "memo" }],
  },
  memo: {
    id: "memo",
    text: ["少来探究我。"],
    textColor: "#ff6b6b",
    choices: [{ text: "继续", nextScene: "memo_reflection" }],
  },
  memo_reflection: {
    id: "memo_reflection",
    text: [
      "那张便签在你脑海中挥之不去。",
      "使你开始审视自己的行动：她的人生结束了，但你的人生还在继续。",
      "或许应该丢掉她的物品，重新调整房间布局，继续过好接下来的生活。",
      "时间一直在走。",
      "被铭记的应该是她，而不是失去她的悲痛。",
      "想到这里，真相真的还重要吗？",
    ],
    choices: [
      { text: "重要", nextScene: "truth_important" },
      { text: "不重要", nextScene: "truth_unimportant" },
    ],
  },
  truth_important: {
    id: "truth_important",
    text: [
      "真相当然重要。",
      "你想要知道为什么她会无缘无故的自杀。",
      "就算结局无法改变，你至少要知道为什么会出现这个结局。",
    ],
    choices: [{ text: "调查卧室", nextScene: "bedroom" }],
  },
  truth_unimportant: {
    id: "truth_unimportant",
    text: [
      "真相哪有这么重要啊…谁都无法改变这个结局。",
      "你深知现在唯一能做的只是给予永眠的女儿最后一点尊重，离开了卧室后，没几天你便委托了专门的公司清理了她的遗物。",
      "你们一家三口又重新回到了那间屋子。",
      "上学的上学，上班的上班，教育孩子的教育孩子。",
      "只不过你的小儿子，在回到家里几天后略显踌躇。",
      "你只当是他对大女儿的怀念，便没有去管。",
      "时间从未怜悯过任何人，优秀的她逐渐退出你的记忆。",
      "一年，两年，三年——像是她从未存在过一样。",
      "【结局三：封存真相】",
    ],
    textColor: "#4a90e2",
    choices: [{ text: "重新开始", nextScene: "start" }],
  },
  bedroom: {
    id: "bedroom",
    text: [
      "你踏入了两个孩子的卧室。",
      "因为害怕触景生情，这几周你们家拿了些日常用品，搬到了外面住。",
      "此时的卧室还保持着她离开那天的模样。",
      "好好查查这里吧。",
    ],
    choices: [
      { text: "墙面地板", nextScene: "wall_floor", isInvestigation: true },
      { text: "床", nextScene: "bed", isInvestigation: true },
      { text: "书桌", nextScene: "desk", isInvestigation: true },
      { text: "书柜", nextScene: "bookshelf", isInvestigation: true },
      { text: "手机", nextScene: "phone_in_bedroom" },
    ],
  },
  phone_in_bedroom: {
    id: "phone_in_bedroom",
    text: ["你已经查看过手机了。"],
    choices: [{ text: "返回卧室调查", nextScene: "bedroom" }],
  },
  wall_floor: {
    id: "wall_floor",
    isInvestigation: true,
    text: [
      "你环顾四周，纯白的墙面隐隐约约能看到涂鸦的痕迹。",
      "那是你的女儿在两三岁时画上去的幼稚图案。",
      "你觉得爱护环境这条规矩需要从小养成，于是训斥了她几句，买了桶油漆重新刷了墙面。",
      "此后家中的墙上再也没出现过任何令人不悦的涂鸦。",
      "现在想来，那时的她会不会误会了什么呢…",
      "这里没有任何可疑的东西。薄灰，白墙，木地板。",
    ],
    choices: [],
  },
  bed: {
    id: "bed",
    isInvestigation: true,
    text: [
      "她的单人床靠墙摆放。",
      "床单枕套被子的粉色上点缀着紫色的小花，那是你四年前精心为她挑选的。",
      "结果买来后她却拒绝你的好意，央求换成黑白的。",
      "你认为她在无理取闹，非常生气地拒绝了她。",
      "因为你完全不能理解为什么一个小姑娘喜欢黑白色。",
      "你看着她放在枕头上折的整整齐齐的被子，一股酸楚感又涌上心头。",
      "这样懂事听话的小棉袄啊……是什么让她永远离开你……",
      "抹了把眼泪后，你开始搜索。",
      "枕头……被子……什么都没有。",
      "最后你搬开了床垫，在垫子和床板的夹缝中找到了一件被划得破破烂烂的衣服。",
      "那是你买给她的粉白色连衣裙，在她小学二年级的时候。",
      "被美工刀划得破破烂烂，一刀比一刀重。",
      "你不敢相信你的眼睛。你的女儿怎么会做出这样的事情？",
    ],
    textColor: "#ff4757",
    choices: [],
  },
  desk: {
    id: "desk",
    isInvestigation: true,
    text: [
      "那是一张保存完好的白色书桌。",
      "从表面上看，左手边是摞学习资料，顶端摆着她的透明笔袋。",
      "右侧立着日历，上面零零散散记了些日程安排。",
      "透明桌垫下夹着张七天的课表，课程密密麻麻的。",
      "书桌永远都被她收拾的很整齐，你从未发现任何异常。",
      "不过她书桌的抽屉里都装了些什么——你确实不知道。",
    ],
    choices: [
      { text: "查看日历", nextScene: "calendar", isInvestigation: true },
      { text: "查看课表", nextScene: "schedule", isInvestigation: true },
      { text: "查看资料", nextScene: "materials", isInvestigation: true },
      { text: "查看抽屉", nextScene: "drawer", isInvestigation: true },
    ],
  },
  calendar: {
    id: "calendar",
    isInvestigation: true,
    text: [
      "来到书桌前，你轻抚桌面。",
      "你将日历从桌上拿起，翻到第一页，轻声读起上面每一条备注。",
      "大型考试日期，调课日期，校内活动日期……",
      "还有全家人的生日，也一一标注。尽管你们从来不庆祝生日。",
      "你终于在第二遍翻到七月时发现了端倪：",
      "七月八日被女儿用红签字笔圈了出来，旁边的备注是——生日。",
      "快速算过一遍之后你终于发现在你所有认识的人中，没有一人是这天的生日。",
      "头皮发麻。",
      "七月八日……这到底是谁的生日……",
    ],
    textColor: "#ff6b6b",
    choices: [],
  },
  schedule: {
    id: "schedule",
    isInvestigation: true,
    text: [
      "你拿开透明垫板，从底下抽出那张巴掌大的自制课表。",
      "虽说是暑假，但是高瞻远瞩的你仍然将她的课程排的像上学期间一样。",
      "七天无休，每天从早上六点上到晚上九点，主要侧重于文科。",
      "你皱着眉细细将课表浏览了一遍，没发现任何异常。",
      "将卡片翻至背面——上面贴着个巨大架子鼓的贴纸。",
      "思绪在你脑中炸开。",
      "她小时候——五岁或者六岁——曾兴奋地表示自己想学架子鼓。",
      "你看着大女儿一脸期待，于是当天傍晚便领着她去培训机构准备报名。",
      "路过一个个乐器教室，你不时向里张望：古筝，吉他，长笛，黑管…",
      "一阵细小的钢琴声让你停下了脚步。",
      "透过钢琴教室的玻璃向里望去，一个十几岁，散发着青春活力的女孩，正端坐在琴凳上弹一曲轻柔的音乐。",
      "傍晚的余晖透过她左手边的窗户洒在她的肩膀上，映得那位姑娘好似一位流连忘返的仙女。",
      "你小时候可从未有过像这样的，可以触摸那黑白琴键，可以优雅地演奏一曲的机会…",
      "在心中算了算一台钢琴的价格，你一咬牙，还是拉着大女儿去报名了钢琴——",
      "绝对，绝对要让我的女儿受最好的教育。",
      "为这事你记得她小小地闹过几次，都被你以冠冕堂皇的理由给生生压了回去。",
      "钢琴贵还是架子鼓贵你不清楚吗？当初是你要学乐器的！",
      "你不觉得你做错了什么。",
      "而且接下来她十年如一日的努力练习让你彻底忘记了架子鼓。",
      "彻底忘记了她喜欢的是架子鼓。",
    ],
    choices: [],
  },
  materials: {
    id: "materials",
    isInvestigation: true,
    text: [
      "透明笔袋里的文具你无比熟悉，资料中的每一张成绩单你也看过。",
      "她似乎没在这里隐藏什么，唯一令你感到些许奇怪的是一本宣传册。",
      "一本早就被你扔掉的美术高中宣传册。",
      "选报高中志愿那天是她生前最后一次与你起冲突。",
      "你一点都不理解，她那么好的文化课成绩，轻轻松松就能在市重点名列前茅，报什么美术高中？",
      "学美术的不都是些学习不好的孩子？",
      "再说又哪个画家是去世之前就出名的？有哪个画家能赚到百万富翁？",
      "你不可能让她拿整个人生开玩笑。",
      "但是那天她就拿着这本宣传册喋喋不休地向你介绍那所学校，恳求将其设为第一志愿。",
      "你听的不耐烦，劝说也没用，大喝几声后抢过宣传册，丢进了垃圾桶。",
      "没等她再反抗，你来到电脑前，按照你的意愿快速替她报好了志愿——确认提交。",
      "接着你反锁了卧室的门，让她一个人在里面反省。",
      "当天晚饭时你才将她放出来，她很开心，并且痛痛快快地向你承认了错误，保证下次绝不再与你顶嘴。",
      "她像往常一样拉开餐桌边的椅子，坐在弟弟身边。",
      "……可能……只是她拿了两份，这一份忘丢了而已……",
    ],
    choices: [],
  },
  drawer: {
    id: "drawer",
    isInvestigation: true,
    text: ["你拉开了抽屉。", "两摞摆放整齐的已订正试卷。", "从表面看，左边放着数学，右边放着物理。"],
    choices: [
      { text: "左边数学试卷", nextScene: "math_papers" },
      { text: "右边物理试卷", nextScene: "physics_papers", isInvestigation: true },
    ],
  },
  math_papers: {
    id: "math_papers",
    text: [
      "你翻开最上层的数学卷子——",
      "垫在下方的物品让你一时回不来神，手一抖，卷子便全洒落到地上——",
      "一台陌生的笔记本电脑藏在那里。",
      "你确信自己从未给她过压岁钱，她自身也没有零花钱……",
      "你突然发现你太不了解她了。",
      "黑色的笔记本电脑上没有任何贴纸，牌子你也不认识。",
      "你颤抖着手将其放上桌面，又拿出电源线连上插座。",
      "屏幕亮了。有密码。",
      "她会将什么作为密码？重要的日子吗？",
    ],
    choices: [
      { text: "日历日期", nextScene: "computer_calendar_password" },
      { text: "家人生日", nextScene: "computer_family_password" },
      { text: "她的生日", nextScene: "computer_her_password" },
      { text: "0708", nextScene: "computer_unlocked" },
    ],
  },
  physics_papers: {
    id: "physics_papers",
    isInvestigation: true,
    text: [
      "你皱了皱眉，翻开了右边的物理试卷。",
      "一张一张不是满分就是九十九的试卷不由得让你联想到了什么。",
      "果不其然，一张夹在试卷中间的物理竞赛准考证映入了你的眼帘。",
      "这是去年的事情。",
      "你知道你女儿的物理一直很好，从没考过年级第二。",
      "而这也是让你头疼的点——她想去参加物理竞赛，长大了还想去研究理论物理。",
      "这怎么能行呢？她可是个姑娘！",
      "哪有一个小姑娘去学物理的！以后真要做这种科研工作会让她嫁不出去的！",
      "为此你说过好多次，一次又一次诚挚地说物理是男生的学科，女生以后肯定学不好物理的……",
      "她每次都配合着点头，对物理的热爱却分毫不减。",
      "这你是怎么知道的呢？因为有一天她拿着这张准考证说要出去一趟。",
      "你差一点没反应过来就放她出去了。",
      "很快，你逼着她父亲押着她，自己收走了她的准考证。",
      "这时你突然意识到你的女儿已经比你高出半个头了，你很难再像小时候那样把她牢牢地掌握在手里。",
      "为了展示你的理解和大度，将准考证放在一边桌子上。",
      "转头便喊她父亲一边押着一边劝，直到考试时间结束后又将准考证还给了她。",
      "这个就当作你幼稚时期结束的留念吧。你听自己这样拍着她的肩膀，叹着气说。",
      "她面色苍白，还想说些什么，却被你赶回了卧室，反锁上门。",
      "你总这样干，意思是你得冷静冷静。",
      "……现在这张准考证夹在这里，也算是情理之中意料之外了。",
    ],
    choices: [],
  },
  bookshelf: {
    id: "bookshelf",
    isInvestigation: true,
    text: [
      "一人多高的白书柜安置在床与书桌的夹角中。",
      "从上到下依次是辅导书，练习册，世界名著和成堆的卷子。",
      "你从未给她买过闲书，怕她走火入魔。",
      "图书馆的借书卡前段时间也退了，因为她偷着借什么《无人生还》，书名玄玄幻幻的，不看都知道三观不正。",
      "现在出了多少未成年为模仿网络小说而身亡的新闻啊，身为家长怎么能不担心…",
      "你从最上方的辅导书开始一本一本的翻了起来。",
      "正当你以为一无所获的时候，一张夹在生物书中的纸片落了下来。",
      "是一张市医院的诊断书。中度焦虑。",
      "你当然记得这张32开的纸。",
      "大女儿初二的时候总是说头疼心慌，夜晚也总是睡不好。",
      "你起初只当她是想逃避课外班，没有搭理。",
      "直到某天凌晨你追完剧，起床去厨房喝水，一转过头却猛然被一把剪刀抵住喉咙。",
      "你是谁，在我们家干什么？透着寒意的熟悉声音来自你面前的女儿。",
      "之后开了灯，你的女儿慌张地对你道了歉，说自己睡觉时听到响声以为是什么不法分子，便从枕边摸出剪刀寻着声音来到厨房。",
      "你这才意识到问题的严重，没收了剪刀，带着她去医院做了一连串检查——",
      "核磁共振，脑电波……查了一圈，废了一大笔钱，大脑确实没出什么问题，夜盲症也只是因为缺乏维生素A。",
      "医生皱着眉看了半天检查报告，开了单子让她去做最后一个检查。",
      "问题就出在这——中度焦虑。",
      "医生给开了两周的假。",
      "你盯着这个诊断，觉得可笑。",
      "一个初二学生，每天只需要学习就好了，有什么可焦虑的。",
      "事情最后你把那张可笑的检查单随便扔在了柜子深处，让她别瞎想，又赶去上学上课了。",
      "由于她之后再没跟你提过这件事，你也将这件事忘得差不多了。",
      "你捏着报告单的手微微颤抖。",
      "这使你感到非常焦躁，促使着你继续搜索书柜。",
      "当搬开最下层的试卷时，你差点惊呼出声。",
      "那里竟然藏着五本游戏杂志！",
      "杂志上没有任何图书馆的标签，而你也确定因怕女儿学坏而从未给过她任何零花钱。",
      "是找同学借的？不可能，以她的责任心，绝对会在死亡之前将书还给对方……",
      "你粗略翻起那几本保存完好的杂志，她果然又夹了东西。",
      "一张用彩铅涂在A4纸上的小画，很旧，却很完好。",
      "两个大人牵着一个小人，是最典型的幼儿园图画。",
      "右下角歪歪扭扭地写着日期，2003.11.03。",
      "你终于想起来了。这是十二年前你三岁的女儿送给你的生日礼物。",
      "那天你接过画，开心极了，抱起你的女儿亲了亲她的面颊，一边夸奖她一边诉说你的开心。",
      "但是几天后你就开心不起来了。",
      "因为听街坊邻里说学画画耽误学习，也不会有什么好前途。",
      "为了你女儿的前程，你决心把她学画画的念头扼杀在摇篮中。",
      "回到家时大女儿还在书桌前涂涂画画，你立马叫她停下，严肃地告诉她要好好学习不能画画，举例说画家出名也得等到死之后。",
      "幼小的孩子哪里听得懂这些道理，她面对突如其来的批评只显得手足无措，不知道该说些什么。",
      "你叹口气，只得塞还给她那张生日礼物，没收了她书桌里的画本画笔，警告她不要画画，接着转身离开不再多解释。",
      "没有看到身后她失落的表情。",
      "……你手忙脚乱地将翻出来的东西塞回书柜。",
    ],
    choices: [],
  },
  computer_calendar_password: {
    id: "computer_calendar_password",
    text: ["密码错误。屏幕上显示着冰冷的字体。"],
    choices: [
      { text: "家人生日", nextScene: "computer_family_password" },
      { text: "她的生日", nextScene: "computer_her_password" },
      { text: "0708", nextScene: "computer_unlocked" },
    ],
  },
  computer_family_password: {
    id: "computer_family_password",
    text: ["密码错误。屏幕上显示着冰冷的字体。"],
    choices: [
      { text: "日历日期", nextScene: "computer_calendar_password" },
      { text: "她的生日", nextScene: "computer_her_password" },
      { text: "0708", nextScene: "computer_unlocked" },
    ],
  },
  computer_her_password: {
    id: "computer_her_password",
    text: ["密码错误。屏幕上显示着冰冷的字体。"],
    choices: [
      { text: "日历日期", nextScene: "computer_calendar_password" },
      { text: "家人生日", nextScene: "computer_family_password" },
      { text: "0708", nextScene: "computer_unlocked" },
    ],
  },
  computer_unlocked: {
    id: "computer_unlocked",
    text: ["密码正确！电脑屏幕亮了起来。"],
    choices: [
      { text: "查看文件", nextScene: "computer_files" },
      { text: "返回卧室", nextScene: "bedroom" },
    ],
  },
  computer_files: {
    id: "computer_files",
    text: ["电脑桌面上有几个文件夹..."],
    choices: [{ text: "返回卧室", nextScene: "bedroom" }],
  },
}

export default function TextAdventureGame() {
  const [currentScene, setCurrentScene] = useState("start")
  const [currentTextIndex, setCurrentTextIndex] = useState(0)
  const [readScenes, setReadScenes] = useState<Set<string>>(new Set())
  const [gameHistory, setGameHistory] = useState<string[]>(["start"])
  const [showMainMenu, setShowMainMenu] = useState(false)
  const [investigationTexts, setInvestigationTexts] = useState<
    Array<{ text: string; color?: string; sceneId: string; textIndex: number }>
  >([])
  const [investigationTextIndex, setInvestigationTextIndex] = useState(0)
  const [visitedInvestigations, setVisitedInvestigations] = useState<Set<string>>(new Set())
  const textContainerRef = useRef<HTMLDivElement>(null)
  const [hasSeenPhoneReflection, setHasSeenPhoneReflection] = useState(false)
  const [deskExplored, setDeskExplored] = useState(false)

  useEffect(() => {
    setReadScenes((prev) => new Set([...prev, currentScene]))
    const scene = gameData[currentScene]

    if (!scene.isInvestigation) {
      setCurrentTextIndex(0)
      setInvestigationTexts([])
      setInvestigationTextIndex(0)
    }
  }, [currentScene])

  useEffect(() => {
    // 自动滚动到底部
    if (textContainerRef.current) {
      setTimeout(() => {
        textContainerRef.current!.scrollTop = textContainerRef.current!.scrollHeight
      }, 100)
    }
  }, [currentTextIndex, investigationTexts, investigationTextIndex])

  const handleChoice = (nextScene: string, isInvestigation = false) => {
    if (nextScene === "memo_reflection") {
      setHasSeenPhoneReflection(true)
    }

    if (isInvestigation) {
      const scene = gameData[nextScene]

      // 如果已经访问过这个调查项目，直接显示所有文本
      if (visitedInvestigations.has(nextScene)) {
        const newTexts = scene.text.map((text, index) => ({
          text,
          color: scene.textColor,
          sceneId: nextScene,
          textIndex: index,
        }))
        setInvestigationTexts((prev) => [...prev, ...newTexts])
      } else {
        // 第一次访问，添加到访问记录并开始逐行显示
        setVisitedInvestigations((prev) => new Set([...prev, nextScene]))
        const firstText = {
          text: scene.text[0],
          color: scene.textColor,
          sceneId: nextScene,
          textIndex: 0,
        }
        setInvestigationTexts((prev) => [...prev, firstText])
        setInvestigationTextIndex(0)
      }
    } else {
      setCurrentScene(nextScene)
      setGameHistory((prev) => [...prev, nextScene])
    }
  }

  const handlePageClick = () => {
    const scene = gameData[currentScene]

    // 如果有正在显示的调查文本，继续显示调查文本
    if (investigationTexts.length > 0) {
      const lastInvestigationText = investigationTexts[investigationTexts.length - 1]
      const investigationScene = gameData[lastInvestigationText.sceneId]

      if (lastInvestigationText.textIndex < investigationScene.text.length - 1) {
        const nextTextIndex = lastInvestigationText.textIndex + 1
        const nextText = {
          text: investigationScene.text[nextTextIndex],
          color: investigationScene.textColor,
          sceneId: lastInvestigationText.sceneId,
          textIndex: nextTextIndex,
        }
        setInvestigationTexts((prev) => [...prev, nextText])
        return
      }
    }

    // 显示当前场景的下一行文本
    if (currentTextIndex < scene.text.length - 1) {
      setCurrentTextIndex(currentTextIndex + 1)
    }
  }

  const saveGame = () => {
    const saveData = {
      currentScene,
      currentTextIndex,
      readScenes: Array.from(readScenes),
      gameHistory,
      investigationTexts,
      investigationTextIndex,
      visitedInvestigations: Array.from(visitedInvestigations),
      hasSeenPhoneReflection,
      deskExplored,
    }
    localStorage.setItem("textAdventureSave", JSON.stringify(saveData))
    alert("游戏已保存！")
  }

  const loadGame = () => {
    const saveData = localStorage.getItem("textAdventureSave")
    if (saveData) {
      const parsed = JSON.parse(saveData)
      setCurrentScene(parsed.currentScene)
      setCurrentTextIndex(parsed.currentTextIndex || 0)
      setReadScenes(new Set(parsed.readScenes))
      setGameHistory(parsed.gameHistory)
      setInvestigationTexts(parsed.investigationTexts || [])
      setInvestigationTextIndex(parsed.investigationTextIndex || 0)
      setVisitedInvestigations(new Set(parsed.visitedInvestigations || []))
      setHasSeenPhoneReflection(parsed.hasSeenPhoneReflection || false)
      setDeskExplored(parsed.deskExplored || false)
      setShowMainMenu(false)
      alert("游戏已读取！")
    } else {
      alert("没有找到存档！")
    }
  }

  const resetGame = () => {
    setCurrentScene("start")
    setCurrentTextIndex(0)
    setReadScenes(new Set())
    setGameHistory(["start"])
    setInvestigationTexts([])
    setInvestigationTextIndex(0)
    setVisitedInvestigations(new Set())
    setHasSeenPhoneReflection(false)
    setDeskExplored(false)
    setShowMainMenu(false)
  }

  const goBack = () => {
    if (gameHistory.length > 1) {
      const newHistory = gameHistory.slice(0, -1)
      setGameHistory(newHistory)
      setCurrentScene(newHistory[newHistory.length - 1])
      setInvestigationTexts([])
      setInvestigationTextIndex(0)
    }
  }

  const scene = gameData[currentScene]
  const isTextComplete = currentTextIndex >= scene.text.length - 1
  const hasMoreInvestigationText =
    investigationTexts.length > 0 &&
    investigationTexts[investigationTexts.length - 1].textIndex <
      gameData[investigationTexts[investigationTexts.length - 1].sceneId].text.length - 1

  if (showMainMenu) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: "rgb(38, 42, 48)" }}>
        <Card
          className="w-full max-w-md"
          style={{ backgroundColor: "rgb(43, 47, 53)", border: "1px solid rgb(60, 64, 70)" }}
        >
          <CardContent className="p-6 space-y-4">
            <h1 className="text-2xl font-bold text-center text-white mb-6">女儿的秘密生活</h1>
            <Button onClick={() => setShowMainMenu(false)} className="w-full bg-blue-600 hover:bg-blue-700">
              继续游戏
            </Button>
            <Button
              onClick={loadGame}
              variant="outline"
              className="w-full border-gray-600 text-gray-300 hover:bg-gray-700 bg-transparent"
            >
              读取存档
            </Button>
            <Button
              onClick={resetGame}
              variant="outline"
              className="w-full border-gray-600 text-gray-300 hover:bg-gray-700 bg-transparent"
            >
              重新开始
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div
      className="min-h-screen p-4 cursor-pointer"
      style={{ backgroundColor: "rgb(38, 42, 48)" }}
      onClick={handlePageClick}
    >
      <div className="flex justify-between items-center mb-4 max-w-4xl mx-auto">
        <Button
          onClick={(e) => {
            e.stopPropagation()
            setShowMainMenu(true)
          }}
          variant="outline"
          size="sm"
          className="border-gray-600 text-gray-300 hover:bg-gray-700"
        >
          <Home className="w-4 h-4 mr-2" />
          主菜单
        </Button>
        <div className="flex gap-2">
          <Button
            onClick={(e) => {
              e.stopPropagation()
              goBack()
            }}
            variant="outline"
            size="sm"
            className="border-gray-600 text-gray-300 hover:bg-gray-700 bg-transparent"
            disabled={gameHistory.length <= 1}
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            返回
          </Button>
          <Button
            onClick={(e) => {
              e.stopPropagation()
              saveGame()
            }}
            variant="outline"
            size="sm"
            className="border-gray-600 text-gray-300 hover:bg-gray-700 bg-transparent"
          >
            <Save className="w-4 h-4 mr-2" />
            存档
          </Button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        <div ref={textContainerRef} className="mb-6 max-h-[70vh] overflow-y-auto space-y-4">
          {/* 显示当前场景的文本 */}
          {scene.text.slice(0, currentTextIndex + 1).map((textPart, index) => (
            <Card
              key={`current-${index}`}
              style={{ backgroundColor: "rgb(43, 47, 53)", border: "1px solid rgb(60, 64, 70)" }}
            >
              <CardContent className="p-4">
                {scene.image && index === 0 && (
                  <div className="mb-4">
                    <img
                      src={scene.image || "/placeholder.svg"}
                      alt="场景图片"
                      className="w-full max-w-md mx-auto rounded-lg"
                    />
                  </div>
                )}
                <div className="text-lg leading-relaxed text-white" style={{ color: scene.textColor || "#ffffff" }}>
                  {textPart}
                </div>
              </CardContent>
            </Card>
          ))}

          {/* 显示调查文本 */}
          {investigationTexts.map((textItem, index) => (
            <Card
              key={`investigation-${index}`}
              style={{ backgroundColor: "rgb(50, 54, 60)", border: "1px solid rgb(70, 74, 80)" }}
            >
              <CardContent className="p-4">
                <div className="text-lg leading-relaxed text-white" style={{ color: textItem.color || "#ffffff" }}>
                  {textItem.text}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* 选择按钮 */}
        {isTextComplete && !hasMoreInvestigationText && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {/* 如果当前场景有选择按钮，显示当前场景的选择 */}
            {scene.choices.length > 0 &&
              scene.choices
                .map((choice) => {
                  // 在卧室中，手机选项总是指向 phone_in_bedroom
                  if (currentScene === "bedroom" && choice.text === "手机") {
                    return { ...choice, nextScene: "phone_in_bedroom" }
                  }
                  return choice
                })
                .map((choice, index) => (
                  <Button
                    key={index}
                    onClick={(e) => {
                      e.stopPropagation()
                      handleChoice(choice.nextScene, choice.isInvestigation)
                    }}
                    className="text-left justify-start bg-gray-700 hover:bg-gray-600 text-white p-4 h-auto min-h-[3rem]"
                    variant="outline"
                    style={{ borderColor: "rgb(60, 64, 70)" }}
                  >
                    <span className="text-sm leading-tight">{choice.text}</span>
                  </Button>
                ))}

            {/* 如果有调查文本但当前场景没有选择，且最后一个调查场景有选择，显示调查场景的选择 */}
            {scene.choices.length === 0 &&
              investigationTexts.length > 0 &&
              (() => {
                const lastInvestigationText = investigationTexts[investigationTexts.length - 1]
                const investigationScene = gameData[lastInvestigationText.sceneId]

                return investigationScene.choices.map((choice, index) => (
                  <Button
                    key={`inv-${index}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      handleChoice(choice.nextScene, choice.isInvestigation)
                    }}
                    className="text-left justify-start bg-gray-700 hover:bg-gray-600 text-white p-4 h-auto min-h-[3rem]"
                    variant="outline"
                    style={{ borderColor: "rgb(60, 64, 70)" }}
                  >
                    <span className="text-sm leading-tight">{choice.text}</span>
                  </Button>
                ))
              })()}
          </div>
        )}

        {/* 提示文字 */}
        {(!isTextComplete || hasMoreInvestigationText) && (
          <div className="text-center text-gray-400 text-sm mt-4">点击页面任意位置继续...</div>
        )}
      </div>
    </div>
  )
}
