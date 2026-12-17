# 唐诗三百首 · 听诗

[下载完整播放器](https://github.com/chensz-u/tang-poetry-player/archive/refs/heads/main.zip)，解压后双击 `index.html` 即可离线听诗。请将 `assets`、`诗音` 和 `诵本` 目录与网页放在一起。

![《宿建德江》听读页面](assets/preview.png)

## 听与读

- **选诗**　按诗名、诗人或诗句搜索。也可以输入《静夜思》《早发白帝城》等常用题名。手机上点右上角的列表图标打开诗目。
- **跟读**　朗读时，当前诗句会变成朱红色。点任意一句可从那里重听。手动翻阅长诗后，点「回到当前句」恢复跟随。
- **换声**　清柔女声、沉稳男声各录有 320 首。切换时按诗句对齐进度。点倍速可在 0.75 至 1.5 倍之间切换。
- **选本**　55 席共用同一套诗文和两套录音。每席的起篇不同，第 55 席按底本顺序排列。可在「下载」中保存当前朗读、整席文本和对应的播放列表。
- **收藏**　点爱心保存喜欢的诗，切到「收藏」后可在收藏中连播。浏览器在本机保存收藏、上次选择的诗篇、诵本、音色和语速。

播放列表使用相对路径。要用其他播放器打开下载的 M3U8 文件，请把文件放入解压后的 `诵本` 目录。

## 版本与素材

诗文以孙洙编选的[《唐诗三百首》电子本](https://www.gutenberg.org/ebooks/52323)为底本，按该本编号收录 320 首，转为简体并校订了部分缺字和异体字。

两套普通话朗读由 [Kokoro-82M-v1.1-zh](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh) 合成，分别使用 `zf_003`、`zm_025` 音色。部分多音字和古人名已调整读音，仍可能有误读。山水插画由 AI 生成。

网页内嵌了 [Ma Shan Zheng](https://github.com/googlefonts/mashanzheng) 和[霞鹜文楷](https://github.com/lxgw/LxgwWenKai) 的字体子集。两款字体均采用 SIL Open Font License 1.1，授权文本见 [seal-OFL.txt](assets/seal-OFL.txt) 和 [kai-OFL.txt](assets/kai-OFL.txt)。
