'use strict';
/* 謎検の事前公開ジャンル（各回15個）と、この練習帳の型の対応 */
const ROUNDS=[
['2026秋','何文字目？ 文字種変換 合体漢字 ふりがな／送りがな 音階 画数 数字の読み方 デジタル数字 境目や隙間 立方体 足りない部分を補完 文字数＝個数 一筆書き ネットワーズ 文字置換パズル'],
['2026春','英語／日本語変換 同じ文字を加える 向きを変えて読む 文字構成 アルファベット 都道府県 方角 トランプ 図形を塗る 枠の形 同じ見た目 位置関係 クロスワード スケルトン ポリオミノ'],
['2025秋','たぬき問題 隠れた言葉 しりとり あるなし問題 五十音 アルファベット 惑星 四季／月 境目や隙間 文字数＝個数 別の表現にする 特殊矢印 迷路 スケルトン 論理パズル'],
['2025春','めがね問題 頭／お尻 漢字カタカナ読み 文字構成 五十音 都道府県 四季／月 指 枠の形 立方体 足りない部分を補完 イラストを複数の言葉に 一筆書き ポリオミノ ネットワーズ'],
['2024秋','英語／日本語変換 頭／お尻 合体漢字 文字構成 アルファベット 音階 元号 四季／月 点つなぎ 枠の形 文字数＝個数 特殊矢印 一筆書き ポリオミノ あみだくじ'],
['2024春','めがね問題 母音子音 漢字カタカナ読み 隠れた言葉 五十音 アルファベット 方角 元号 図形を塗る 枠の形 同じ見た目 文字数＝個数 一筆書き スケルトン ポリオミノ'],
['2023秋','対義語 足りない文字を補完 しりとり あるなし問題 曜日 都道府県 音階 指 点つなぎ 足りない部分を補完 同じ見た目 文字数＝個数 あみだくじ スケルトン ネットワーズ'],
].map(([r,g])=>({r,g:g.split(' ')}));
const G2F={'何文字目？':'bunsu','文字種変換':'kanakan','合体漢字':'gattai','音階':'narabi kashira kazu','画数':'kazu','数字の読み方':'kazu','デジタル数字':'deji segcalc','立方体':'cube','文字数＝個数':'kosuu','一筆書き':'hitofude','ネットワーズ':'nets','文字置換パズル':'bangou','英語／日本語変換':'eigo','同じ文字を加える':'kyotsu','文字構成':'gattai','アルファベット':'bunsu','都道府県':'narabi','方角':'houi narabi','トランプ':'narabi','図形を塗る':'nuru','クロスワード':'bangou','スケルトン':'skel','ポリオミノ':'poly','たぬき問題':'tanuki','めがね問題':'tanuki','隠れた言葉':'aruna houi','しりとり':'shiri','あるなし問題':'aruna','五十音':'gojuon yaji','惑星':'narabi kashira','四季／月':'narabi kashira','曜日':'narabi kashira kazu','元号':'narabi kashira','指':'narabi kashira','特殊矢印':'yaji','別の表現にする':'flick','論理パズル':'ronri','頭／お尻':'housoku','漢字カタカナ読み':'kanakan','あみだくじ':'amida','足りない文字を補完':'kyotsu'};
const FREQ={};ROUNDS.forEach((x,i)=>x.g.forEach(g=>(G2F[g]||'').split(' ').filter(Boolean).forEach(f=>(FREQ[f]=FREQ[f]||new Set()).add(i))));
const YET=[...new Set(ROUNDS.flatMap(x=>x.g))].filter(g=>!G2F[g]);
const SOURCES=[['2026年秋の出題ジャンル','https://www.nazoken.com/testrange/2026autumn/'],['2026年春の出題ジャンル','https://www.scrapmagazine.com/news/testrange_2026spring/'],['2025年秋の出題ジャンル','https://www.scrapmagazine.com/news/testrange_2025autumn/'],['2025年春の出題ジャンル','https://www.nazoken.com/testrange/2025spring/'],['2024年秋の出題ジャンル','https://www.nazoken.com/testrange/2024autumn/'],['2024年春の出題ジャンル','https://www.nazoken.com/testrange/2024spring/index.html'],['2023年秋の出題ジャンル','https://www.nazoken.com/testrange/2023autumn/'],['謎検の公式ガイド（級と点数）','https://www.nazoken.com/guide.html'],['謎検の公式練習問題','https://www.nazoken.com/exercise-n/'],['謎解き練習問題.com（207問を分類）','https://xn--w8j172i311awtbc2uivbf77b.com/']];
