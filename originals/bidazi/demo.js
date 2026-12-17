const preset={
  "tone": "serene",
  "styleColor": "#FAF9F6",
  "radar": {
    "language": 88,
    "structure": 82,
    "imagery": 94,
    "emotion": 86,
    "innovation": 80
  },
  "authors": [
    {
      "name": "朱自清",
      "work": "《春》",
      "similarity": 100,
      "reason": "原文出自朱自清《春》。反复的盼望、景物的拟人和长短句交替，共同构成轻快而有生气的节奏。"
    },
    {
      "name": "老舍",
      "work": "《济南的冬天》",
      "similarity": 87,
      "reason": "“太阳的脸红起来了”把景物写成人，温暖、亲切的口吻与《济南的冬天》相近。"
    },
    {
      "name": "汪曾祺",
      "work": "《人间草木》",
      "similarity": 82,
      "reason": "“嫩嫩的，绿绿的”从颜色和触感落笔，几句短话写出草木的生趣。"
    }
  ],
  "annotations": [
    {
      "id": "spring-1",
      "quote": "盼望着，盼望着，东风来了，春天的脚步近了。",
      "comment": "重复“盼望着”先建立期待，再用脚步把季节写成正在接近的人。读者先感到心情，随后才看见春景。"
    },
    {
      "id": "spring-2",
      "quote": "山朗润起来了，水涨起来了，太阳的脸红起来了。",
      "comment": "三个并列分句由山到水再到太阳，扩大视野。“起来了”的复现让静态景物有了共同的生长感。"
    },
    {
      "id": "spring-3",
      "quote": "小草偷偷地从土里钻出来，嫩嫩的，绿绿的。",
      "comment": "“钻”给小草一个具体动作；后两个短语补上触感和颜色。句子先动起来，再慢下来细看。"
    }
  ],
  "bestQuote": "小草偷偷地从土里钻出来，嫩嫩的，绿绿的。",
  "toneMetaphor": "风从草地上来",
  "textOverview": "这段文字最先带来的不是景色，而是等候的心情。两声“盼望着”让春天还没有露面，就已经有人在迎接它。山、水、太阳随后醒来，视线才慢慢落到脚边的小草。",
  "literaryAnalysis": "“钻”字让小草有了试探的动作，“嫩嫩的，绿绿的”又让目光停下来。写景的句子在这里变短，接着是打滚、踢球、赛跑：人没有站在风景之外欣赏，而是走了进去。最后一句把风和草都放轻，热闹之后，留下可以歇一歇的柔软。",
  "comparison": "与老舍《济南的冬天》一样，这里的拟人使自然变得亲近；但这段《春》更向外舒展，连续的动词带着人跑起来。写到草木的颜色和触感时，又能与汪曾祺细看日常的笔法相照应。",
  "conclusion": "这份明亮并不靠一个“美”字撑起。它藏在小草钻出的动作里，也藏在人愿意坐下、躺下的松弛里。从盼春到身在春中，情绪的变化已经随着身体的动作完成了。",
  "emotionalClosing": "春天还没有走近，心已经跟着那声“盼望着”，往前了一步。"
};
const demoState={
  "state": {
    "articles": [
      {
        "id": "public-spring",
        "title": "春 · 节选",
        "author": "朱自清",
        "content": "盼望着，盼望着，东风来了，春天的脚步近了。\n\n一切都像刚睡醒的样子，欣欣然张开了眼。山朗润起来了，水涨起来了，太阳的脸红起来了。\n\n小草偷偷地从土里钻出来，嫩嫩的，绿绿的。园子里，田野里，瞧去，一大片一大片满是的。坐着，躺着，打两个滚，踢几脚球，赛几趟跑，捉几回迷藏。风轻悄悄的，草软绵绵的。",
        "reviewFp": 3023146531,
        "createdAt": "2026-11-21",
        "updatedAt": "2026-11-21"
      }
    ],
    "activeArticleId": "public-spring",
    "isReviewing": true
  },
  "version": 0
};
demoState.state.articles[0].review=preset;
demoState.state.cachedReview=preset;
localStorage.setItem("portfolio-original-bidazi-37",JSON.stringify(demoState));
const nativeFetch=window.fetch.bind(window);window.fetch=async (url,options)=>{if(String(url)==='/api/review'){const body=JSON.parse(options.body||'{}');const result={...preset,annotations:preset.annotations.filter(a=>(body.content||'').includes(a.quote))};return new Response(JSON.stringify(result),{status:200,headers:{'Content-Type':'application/json'}});}return nativeFetch(url,options);};