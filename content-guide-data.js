/* Curated page purposes; not equipment operating instructions. */
window.UkiwaContents = [
  {
    "path": "pas-vt-withstand-simulator.html",
    "title": "VT内蔵PAS 耐圧試験シミュレーター",
    "category": "測定・点検",
    "description": "U・V・Wのつなぎ方を変えて、内蔵VTと他の相にかかる電圧がどう変わるかを計算する。",
    "tags": "PAS VT内蔵 耐圧 耐圧試験 1相ずつ 三相一括 短絡 つなぎ方 焼損 シミュレーター",
    "related": [
      "withstand-connections.html",
      "vt-water-analogy.html",
      "pas-vtla-3d.html"
    ]
  },
  {
    "path": "pv-self-consumption-simulator.html",
    "title": "自家消費太陽光 シミュレーター",
    "category": "機器・動作",
    "description": "パネルで作った電気が工場で使われるまでを1歩ずつたどり、1日の動きと事故のときの切り離しを見る。",
    "tags": "太陽光 太陽光発電 自家消費 パワコン PCS 逆電力 RPR 地絡過電圧 OVGR 系統連系 シミュレーター",
    "related": [
      "ovgr-rpr-8steps.html",
      "relay-test-flow.html",
      "single-line-lab.html"
    ]
  },
  {
    "path": "lightning-town.html",
    "title": "雷と停電の街",
    "category": "保護・配線",
    "description": "66kV変電所と街の立体模型に雷を落とし、需要家と変電所の継電器の競争、再送電、波及事故、もらい動作を系統図・波形・協調曲線で確かめる。",
    "tags": "保護協調 波及事故 もらい動作 再閉路 再送電 時限順送 OCR 過電流継電器 瞬時要素 超反限時 SOG PAS GR DGR 地絡 短絡 短絡電流 配電用変電所 変電所 送電鉄塔 避雷器 断路器 主変圧器 系統図 雷 落雷 停電 シミュレーター 3D 雷と停電の街（保護協調と波及事故）",
    "related": [
      "ocr-tap-calculator.html",
      "relay-judge-range.html",
      "single-line-lab.html"
    ]
  },
  {
    "path": "withstand-connections.html",
    "title": "耐圧試験のつなぎ方",
    "category": "測定・点検",
    "description": "PAS・ケーブル・VT・CT・EVT・ZPD・LA・変圧器などを押すと、結線図と「切り離す・短絡・接地・電圧」の手順が出る。",
    "tags": "耐圧 耐圧試験 絶縁耐力試験 10350V 結線 つなぎ方 三線短絡 3相一括 短絡クリップ PAS VT CT EVT ZPD ZPC LA VCT DS LBS VCB 変圧器 進相コンデンサ 直列リアクトル P1 P2 Y1 Y2 制御線 耐圧試験のつなぎ方・機器別",
    "related": [
      "ukiwamemo_kyounonande_taiatsu_reactor_ic.html",
      "ac-withstand-test-simulator.html",
      "test-measurement.html"
    ]
  },
  {
    "path": "scott-transformer.html",
    "title": "非常用発電機とスコット",
    "category": "機器・動作",
    "description": "単相変圧器1台・2台・逆V結線・スコット・3台で単相負荷をつなぎ、発電機の逆相電流を比べる。スコットを選ぶ理由を文献つきで。",
    "tags": "スコット スコット結線 スコットトランス T結線 M座 T座 主座 √3/2 逆相電流 不平衡 単相負荷 非常用発電機 ダブルスロー 切替開閉器 逆V結線 逆V 1:2:1 同相電流 単相変圧器2台 設備不平衡率 NEGA JEM 1354 シミュレーター 非常用発電機とスコットトランス",
    "related": [
      "generator-rescue-island.html",
      "single-line-lab.html",
      "ct-calculator.html"
    ]
  },
  {
    "path": "single-line-lab.html",
    "title": "動く単線結線図",
    "category": "機器・動作",
    "description": "負荷・力率を変え、変圧器の一次・二次とCT二次の電流を図で比較。",
    "tags": "三相平衡 単線結線図 PAS VCB CT 変圧器 kW kVA 力率 線間電圧 線電流",
    "related": [
      "ct-calculator.html",
      "equipment-map.html",
      "relay-basics.html"
    ]
  },
  {
    "path": "ac-withstand-test-simulator.html",
    "title": "耐圧の充電電流を計算",
    "category": "計算",
    "description": "ケーブル条件から、根拠別の充電電流・リアクトル台数・トランス負担を比較。",
    "tags": "耐圧 CV 静電容量 Ic IL R-1220K DR-1220MH 充電電流とリアクトルを比べる",
    "related": [
      "ukiwamemo_kyounonande_taiatsu_reactor_ic.html",
      "ppe-withstand-guide.html",
      "test-measurement.html"
    ]
  },
  {
    "path": "ocr-tap-calculator.html",
    "title": "OCRのタップを計算",
    "category": "計算",
    "description": "CT比と負荷条件を入力し、整定候補と時間協調の考え方を確認。",
    "tags": "整定値 決め方 ちがい 突入 短絡 過電流 51 50 タップ 整定 K2OC OCRの限時・瞬時・ダイヤル",
    "related": [
      "ct-calculator.html",
      "relay-basics.html",
      "relay-quickref.html"
    ]
  },
  {
    "path": "ct-calculator.html",
    "title": "CT比を選ぶ",
    "category": "計算",
    "description": "変圧器を1台ずつ入れて合計。単相は相間ごと、三相は全部を足してCT候補を出す。",
    "tags": "変流器 変流比 kVA アンペア 単相 三相 複数台 何台も 合計 相間 不明 RS ST TR 不平衡 75/5 CT比と変圧器の相別電流",
    "related": [
      "ocr-tap-calculator.html",
      "ukiwamemo_kyounonande_b_ground_transformer.html",
      "equipment-map.html"
    ]
  },
  {
    "path": "cable-size-simulator.html",
    "title": "電線の太さを選ぶ",
    "category": "計算",
    "description": "電流・距離・敷設条件から、許容電流と電圧変化をサイズ別に比較。",
    "tags": "ケーブル CV CVD CVT sq mm2 単相3線 中性線 電圧降下 電線の太さを比べる",
    "related": [
      "ct-calculator.html",
      "ac-withstand-test-simulator.html",
      "insulation-resistance-principle.html"
    ]
  },
  {
    "path": "protective-relay.html",
    "title": "継電器を型式で調べる",
    "category": "保護・配線",
    "description": "メーカー・型式から、試験教材と公式資料の入口を探す。",
    "tags": "リレー OCR DGR SOG OVGR RPR OVR UVR ELR Igr Ior 保護継電器・絶縁監視の型式検索",
    "related": [
      "relay-basics.html",
      "relay-test-reference.html",
      "relay-quickref.html"
    ]
  },
  {
    "path": "relay-basics.html",
    "title": "まず覚える4つの継電器",
    "category": "保護・配線",
    "description": "何を検出し、どんな異常から設備を守るかを4種類で整理。",
    "tags": "過電流 地絡 逆電力 零相 電圧 はじめて 基礎 OCR・DGR・OVGR・RPRの違い",
    "related": [
      "protective-relay.html",
      "sequence-basics.html",
      "equipment-map.html"
    ]
  },
  {
    "path": "relay-quickref.html",
    "title": "継電器の試験方法アンチョコ",
    "category": "保護・配線",
    "description": "保護要素から、試験入力・動作・復旧時に見る項目を探す。",
    "tags": "OCR DGR GR OVGR RPR 整定 動作値 動作時間",
    "related": [
      "protective-relay.html",
      "relay-test-reference.html",
      "test-measurement.html"
    ]
  },
  {
    "path": "relay-test-reference.html",
    "title": "10型式の試験早見表",
    "category": "保護・配線",
    "description": "10型式の確認項目・基準・困ったとき・更新情報を一覧で読む。",
    "tags": "戸上 オムロン 三菱 基準値 取説 型式別の試験早見表",
    "related": [
      "protective-relay.html",
      "relay-quickref.html",
      "relay-wiring.html"
    ]
  },
  {
    "path": "relay-wiring.html",
    "title": "K2DG-AV1の配線と試験",
    "category": "保護・配線",
    "description": "ZCT・ZPD・電源・出力接点から、試験入力と故障影響を追う。",
    "tags": "DGR 地絡方向 Io Vo 位相 Z1 Z2 T E K2DG-AV1の配線と動作",
    "related": [
      "relay-basics.html",
      "sequence-basics.html",
      "protective-relay.html"
    ]
  },
  {
    "path": "relay-wiring-k2ov-k2uv.html",
    "title": "K2OV・K2UVの配線と試験",
    "category": "保護・配線",
    "description": "過電圧・不足電圧の入力、型式差分、接点の変化を確認。",
    "tags": "OVR UVR 59 27 電圧 オムロン",
    "related": [
      "relay-basics.html",
      "sequence-basics.html",
      "protective-relay.html"
    ]
  },
  {
    "path": "relay-test-flow.html",
    "title": "OVGR・RPR試験フロー",
    "category": "保護・配線",
    "description": "試験の準備から動作・復旧までを教材の流れで追う。",
    "tags": "零相過電圧 逆電力 OVGR RPR OVGR・RPRの試験フロー",
    "related": [
      "ovgr-rpr-8steps.html",
      "pukapuka-ukiwa-memo-standalone.html",
      "protective-relay.html"
    ]
  },
  {
    "path": "ovgr-rpr-8steps.html",
    "title": "OVGR・RPR試験の8ステップ",
    "category": "保護・配線",
    "description": "試験前・動作確認・復旧の各段階で照合する事項を読む。",
    "tags": "OVGR RPR 手順 トリップ 復帰 OVGR・RPR試験の確認順序",
    "related": [
      "relay-test-flow.html",
      "pukapuka-ukiwa-memo-standalone.html",
      "test-measurement.html"
    ]
  },
  {
    "path": "pukapuka-ukiwa-memo-standalone.html",
    "title": "OVGR・RPRの学習ノート",
    "category": "保護・配線",
    "description": "零相過電圧と逆電力の入力・意味・試験での区別を学ぶ。",
    "tags": "OVGR RPR 基礎 逆潮流",
    "related": [
      "relay-basics.html",
      "relay-test-flow.html",
      "protective-relay.html"
    ]
  },
  {
    "path": "KP-PRRV-CPC_実機準拠アンチョコ_サイト.html",
    "title": "KP-PRRV-CPC 現場アンチョコ",
    "category": "保護・配線",
    "description": "対象型式の端子・OVGR/RPR・試験条件を照合するための教材。",
    "tags": "戸上 KP PRRV CPC 零相 逆電力 KP-PRRV-CPCの現場アンチョコ",
    "related": [
      "protective-relay.html",
      "relay-test-reference.html",
      "relay-test-flow.html"
    ]
  },
  {
    "path": "relay-anchoko.html",
    "title": "リレー試験のアンチョコ",
    "category": "保護・配線",
    "description": "これまで作ったリレーのアンチョコ・試験シートを、種類別に1ページで探す。",
    "tags": "アンチョコ 一覧 OVGR RPR K2 DUT 3E 系統連系 試験シート リレー試験アンチョコ一覧",
    "related": [
      "protective-relay.html",
      "relay-quickref.html",
      "relay-judge-range.html"
    ]
  },
  {
    "path": "3e-relay-test-sheet.html",
    "title": "3Eリレー 試験シート",
    "category": "保護・配線",
    "description": "オムロンSE-KP1N＋SET-3Aを、WPS-22で試験する過負荷・欠相・反相の手順・管理値・スイッチの見方。",
    "tags": "3E 3Eリレー モータリレー オムロン SE SET-3A WPS-22 過負荷 欠相 反相 MULTIPLY 3Eリレー 試験シート（SE-KP1N・WPS-22）",
    "related": [
      "dut-relay-test-sheet.html",
      "relay-test-reference.html",
      "protective-relay.html"
    ]
  },
  {
    "path": "dut-relay-test-sheet.html",
    "title": "DUT保護継電器 試験シート",
    "category": "保護・配線",
    "description": "富士電機DUT（6形）のOCR・UVR・OVR・OVGR・DGR・OCGRを、DUTT1とIP-R2000で試験するつなぎ方・管理値・パネル操作。",
    "tags": "富士電機 DUT DUTT1 OCR UVR OVR OVGR DGR OCGR GR 51 27 59 64 67G 51G IP-R2000 整定 管理値",
    "related": [
      "relay-judge-range.html",
      "relay-test-reference.html",
      "protective-relay.html"
    ]
  },
  {
    "path": "RX4744_系統連系保護継電器_現場アンチョコ.html",
    "title": "RX4744 現場アンチョコ",
    "category": "保護・配線",
    "description": "系統連系保護の試験器機能と、試験項目の対応を読む。",
    "tags": "NF RX4744 位相 周波数 RX4744の試験器アンチョコ",
    "related": [
      "cpp1-a02d2-rx4744.html",
      "measuring-instruments.html",
      "relay-quickref.html"
    ]
  },
  {
    "path": "cpp1-a02d2-rx4744.html",
    "title": "CPP1-A02D2 × RX4744 現場アンチョコ",
    "category": "保護・配線",
    "description": "継電器と試験器の組合せで、入力・端子・確認項目を整理。",
    "tags": "三菱 MELPRO DASH DSL DSH UV UF OF RP 位相",
    "related": [
      "RX4744_系統連系保護継電器_現場アンチョコ.html",
      "protective-relay.html",
      "sequence-basics.html"
    ]
  },
  {
    "path": "motor-protection-relays.html",
    "title": "モータ保護リレー（1E・2E・3E）",
    "category": "保護・配線",
    "description": "Eの数字、保護機能、主回路と制御回路、接点動作を区別。",
    "tags": "モーター 電動機 欠相 逆相 過負荷 THR EMPR 1E・2E・3Eのモータ保護",
    "related": [
      "protective-relay.html",
      "sequence-basics.html",
      "insulation-resistance-principle.html"
    ]
  },
  {
    "path": "insulation-monitoring-test.html",
    "title": "集合形絶縁監視の試験",
    "category": "保護・配線",
    "description": "Io・Ior・Igrと、監視装置の検出・警報・試験の関係を学ぶ。",
    "tags": "漏電 ELR LSIG ベクトル 絶縁監視 集合形絶縁監視の試験教材",
    "related": [
      "protective-relay.html",
      "insulation-resistance-principle.html",
      "test-measurement.html"
    ]
  },
  {
    "path": "test-measurement.html",
    "title": "試験のやり方を調べる",
    "category": "測定・点検",
    "description": "試験の目的から、器具候補・確認工程・測定値の意味へ進む。",
    "tags": "試験方法 工程 復旧 OCR 接地 絶縁 油 試験名から方法と器具を探す",
    "related": [
      "measuring-instruments.html",
      "measurement-principles.html",
      "relay-quickref.html"
    ]
  },
  {
    "path": "measuring-instruments.html",
    "title": "測定器を型式で調べる",
    "category": "測定・点検",
    "description": "器具型式から用途・測定範囲・関連試験・公式取説を探す。",
    "tags": "IP-1110 DI-05N DI-11N ET-5 GCR-mini メガー テスター 測定器・試験器の型式検索",
    "related": [
      "test-measurement.html",
      "measurement-principles.html",
      "instrument-calibration-guide.html"
    ]
  },
  {
    "path": "measurement-principles.html",
    "title": "測定器の原理",
    "category": "測定・点検",
    "description": "絶縁抵抗・接地抵抗を、何を測る器具かから選んで学ぶ。",
    "tags": "めがー アーステスター 原理 入門 測定器の原理から学ぶ",
    "related": [
      "insulation-resistance-principle.html",
      "earth-resistance-et5.html",
      "measuring-instruments.html"
    ]
  },
  {
    "path": "insulation-resistance-principle.html",
    "title": "絶縁抵抗測定の原理",
    "category": "測定・点検",
    "description": "合格ライン（0.1・0.2・0.4MΩ）とレンジの選び方、測る二点、接点の開閉で変わる測定範囲。",
    "tags": "メガー めがー MΩ ゼロ 合格 基準 判定値 レンジ 125V 250V 500V 58条 1mA IR4052 インバーター マグネット 二次側 絶縁抵抗：測る二点と範囲",
    "related": [
      "vcb-inspection-guide.html",
      "motor-starting-insulation.html",
      "test-measurement.html"
    ]
  },
  {
    "path": "motor-starting-insulation.html",
    "title": "始動方式別 絶縁抵抗は何本当てる？",
    "category": "測定・点検",
    "description": "停止中につながる「島」を数えて当てる点を決める。端子をタップして確かめるシミュレーター付き。",
    "tags": "メガー モーター 電動機 スターデルタ Y-Δ コンドルファ リアクトル 正逆 巻線形 二次抵抗 マグネット 二次側 何本 1本 3本 始動方式 シミュレーター 合成 58条 短絡 始動方式別：絶縁抵抗は何本当てる？",
    "related": [
      "insulation-resistance-principle.html",
      "motor-protection-relays.html",
      "sequence-basics.html"
    ]
  },
  {
    "path": "earth-resistance-et5.html",
    "title": "接地抵抗測定の原理（ET-5）",
    "category": "測定・点検",
    "description": "E・P・Cの役割、三極法と二極法、ET-5の読み方を学ぶ。",
    "tags": "接地杭 補助極 アーステスター 2極 3極 ゼロチェック ET-5：接地抵抗と三極法",
    "related": [
      "measurement-principles.html",
      "measuring-instruments.html",
      "pc-grounding-guide.html"
    ]
  },
  {
    "path": "vcb-inspection-guide.html",
    "title": "VCBを点検する",
    "category": "測定・点検",
    "description": "絶縁抵抗500MΩ・真空度22kV・接触抵抗・動作電圧・開極時間・連動。12の手順と、記録・判定。",
    "tags": "真空遮断器 VCB点検 メガー 絶縁抵抗 500MΩ 真空度 真空チェッカー 22kV 接触抵抗 μΩ 注油 グリース 締付トルク 投入 引外し 最低動作電圧 60% 開極時間 三相不ぞろい 連動試験 トラッキング 清掃 周期 更新 普通点検 細密点検 巡視 故障 入らない 切れない 蓄勢 同極 異極 VMC",
    "related": [
      "insulation-resistance-principle.html",
      "withstand-connections.html",
      "relay-judge-range.html"
    ]
  },
  {
    "path": "instrument-calibration-guide.html",
    "title": "計器を校正する",
    "category": "測定・点検",
    "description": "標準と指示値の比較、補正値、不確かさ、CT・VTを含む範囲を確認。",
    "tags": "テスター 電圧計 電流計 誤差 rdg fs 標準器 計器校正と誤差の意味",
    "related": [
      "measuring-instruments.html",
      "ct-calculator.html",
      "measurement-principles.html"
    ]
  },
  {
    "path": "ppe-withstand-guide.html",
    "title": "防具の耐圧試験",
    "category": "測定・点検",
    "description": "品目ごとに、絶縁の壁を挟む電極・試験条件・判定・記録を学ぶ。",
    "tags": "保護具 ゴム ヘルメット シート カバー 操作棒 水 手袋・長靴・防具の耐圧",
    "related": [
      "ac-withstand-test-simulator.html",
      "test-measurement.html",
      "instrument-calibration-guide.html"
    ]
  },
  {
    "path": "equipment-map.html",
    "title": "機器の図から探す",
    "category": "機器・動作",
    "description": "キュービクルの絵から21機器の役割と点検教材を開く。",
    "tags": "GIS PAS AS VCB LBS DS PF CT VT SC SR LA ZCT ZPD 図から受変電機器を探す",
    "related": [
      "relay-basics.html",
      "measurement-principles.html",
      "sequence-basics.html"
    ]
  },
  {
    "path": "sequence-basics.html",
    "title": "リレーシーケンス",
    "category": "機器・動作",
    "description": "22教材を操作し、接点・自己保持・タイマ・設備動作を順に理解。",
    "tags": "リレー a接点 b接点 励磁 消磁 スターデルタ インターロック 接点・コイル・時間のシーケンス",
    "related": [
      "motor-protection-relays.html",
      "generator-rescue-island.html",
      "relay-basics.html"
    ]
  },
  {
    "path": "generator-rescue-island.html",
    "title": "非常用発電機の試験",
    "category": "機器・動作",
    "description": "自動始動・停止、保護、負荷、温度、蓄電池を目的別に探す。",
    "tags": "発電機 63Q 26W ソレノイド ガバナ AVR 始動 負荷 非常用発電機の試験としくみ",
    "related": [
      "sequence-basics.html",
      "test-measurement.html",
      "equipment-map.html"
    ]
  },
  {
    "path": "cable-termination-guide.html",
    "title": "ケーブルの端末処理",
    "category": "機器・動作",
    "description": "テープ巻形・プレハブ形・常温収縮形・熱収縮形・がい管形と、屋内・屋外・耐塩害の違いを図で比べる。",
    "tags": "端末処理 ケーブルヘッド ストレスコーン ゴムストレスコーン 常温収縮 熱収縮 がい管 耐塩害 CVT 高圧ケーブルの端末処理",
    "related": [
      "equipment-map.html",
      "insulation-resistance-principle.html",
      "ac-withstand-test-simulator.html"
    ]
  },
  {
    "path": "pc-grounding-guide.html",
    "title": "PC接地とペテルゼンコイル",
    "category": "現場の疑問",
    "description": "地絡電流の帰路と、接地方式・コイル・SOGの関係を図で読む。",
    "tags": "消弧リアクトル 中性点 接地用コンデンサ B付き",
    "related": [
      "ukiwamemo_kyounonande_shg_df3_ic_io.html",
      "earth-resistance-et5.html",
      "equipment-map.html"
    ]
  },
  {
    "path": "ukiwamemo_kyounonande_b_ground_transformer.html",
    "title": "B種接地線は、なぜ電灯38sq・動力22sq？",
    "category": "現場の疑問",
    "description": "二次定格電流と1相分容量を区別し、接地線の考え方を確認。",
    "tags": "38sq 22sq 0.052 単相 三相 接地線 B種接地線と変圧器容量",
    "related": [
      "ct-calculator.html",
      "earth-resistance-et5.html",
      "equipment-map.html"
    ]
  },
  {
    "path": "ukiwamemo_kyounonande_shg_df3_ic_io.html",
    "title": "SHG-DF3：DGRなのに「電流＋電流」？",
    "category": "現場の疑問",
    "description": "Ic・IoとVo・Io、非接地とPC接地の違いを原理から読む。",
    "tags": "地絡方向 ZCT Ic Io Vo PC接地 SHG-DF3：DGRなのに電流＋電流？",
    "related": [
      "pc-grounding-guide.html",
      "relay-wiring.html",
      "relay-basics.html"
    ]
  },
  {
    "path": "ukiwamemo_kyounonande_taiatsu_reactor_ic.html",
    "title": "耐圧試験の電流は、どこを通って戻る？",
    "category": "現場の疑問",
    "description": "ケーブルとリアクトルの帰路、A1/A2、0端子と接地端子を図で追う。",
    "tags": "R-1220K DR-1220MH Ic IL A1 A2 リアクトルなし 耐圧試験の電流はどこへ戻る？",
    "related": [
      "ac-withstand-test-simulator.html",
      "ppe-withstand-guide.html",
      "measurement-principles.html"
    ]
  },
  {
    "path": "why-today.html",
    "title": "今日の「なんで？」",
    "category": "現場の疑問",
    "description": "現場の疑問から、接地・変圧器・耐圧電流の記事を選ぶ。",
    "tags": "なぜ 理由 なんで 疑問 今日の「なんで？」記事一覧",
    "related": [
      "equipment-map.html",
      "measurement-principles.html",
      "relay-basics.html"
    ]
  },
  {
    "path": "near-miss.html",
    "title": "やらかし・ヒヤリメモ",
    "category": "記録・島",
    "description": "絶縁監視の離線・PASの最終状態・CTD接続などの振り返り。",
    "tags": "失敗 ヒヤリ 復旧 離線 PAS CTD やらかし・ヒヤリから振り返る",
    "related": [
      "field-essentials.html",
      "pukapuka-diary.html",
      "test-measurement.html"
    ]
  },
  {
    "path": "field-essentials.html",
    "title": "現場に必要なもの",
    "category": "記録・島",
    "description": "普段の持ち物・機器用工具・あると便利な候補を整理。",
    "tags": "準備 工具 持ち物 チェック 現場の持ち物メモ",
    "related": [
      "near-miss.html",
      "measuring-instruments.html",
      "test-measurement.html"
    ]
  },
  {
    "path": "pukapuka-diary.html",
    "title": "ぷかぷか日誌",
    "category": "記録・島",
    "description": "仕事・勉強・サイトづくりの記録を日付から読む。",
    "tags": "日記 記録 PAS 耐圧 竣工 電工ナイフ 被覆 皮むき PDC 高圧引下線",
    "related": [
      "near-miss.html",
      "why-today.html",
      "about.html"
    ]
  },
  {
    "path": "glossary.html",
    "title": "用語を引く",
    "category": "記録・島",
    "description": "PAS（Pole Air Switch）など、電気保安の略語・用語450語以上を、英語の正式名・読み・くわしい解説つきで。本文の用語ポップアップと同じ解説の本体。",
    "tags": "用語 略語 英語 PAS VCB OCR GR DGR OVGR ZCT EVT ZPD LBS PF DS LA CT VT 接地 絶縁 耐圧 シーケンス 用語・機器図鑑 用語を引く（用語・機器図鑑）",
    "related": [
      "zukan.html",
      "equipment-map.html",
      "protective-relay.html"
    ]
  },
  {
    "path": "zukan.html",
    "title": "360°で見る高圧機器",
    "category": "記録・島",
    "description": "高圧機器21台とキュービクル全体を、回す・切り開く・分解する・いじる3D図鑑。",
    "tags": "うきわメモ図鑑 浮き輪 図鑑 用語 機器 略語 3D 360度 立体 高圧機器",
    "related": [
      "equipment-map.html",
      "about.html",
      "index.html"
    ]
  },
  {
    "path": "about.html",
    "title": "うきわメモについて",
    "category": "記録・島",
    "description": "このサイトの目的と、使い方の考え方を読む。",
    "tags": "サイト 目的 電気保安",
    "related": [
      "index.html",
      "why-today.html",
      "zukan.html"
    ]
  },
  {
    "path": "index.html",
    "title": "うきわメモのホーム",
    "category": "記録・島",
    "description": "計算・試験・原理・機器の主な入口を島から選ぶ。",
    "tags": "トップ ホーム 全体",
    "related": [
      "equipment-map.html",
      "measurement-principles.html",
      "why-today.html"
    ]
  },
  {
    "path": "analytics-info.html",
    "title": "アクセス解析について",
    "category": "記録・島",
    "description": "アクセス解析の利用目的・同意・保存される情報を確認。",
    "tags": "プライバシー Cookie 設定",
    "related": [
      "about.html",
      "index.html",
      "zukan.html"
    ]
  },
  {
    "path": "relay-judge-range.html",
    "title": "リレーの良否を計算",
    "category": "保護・配線",
    "description": "OCR・GR・DGR・OVGR・OVR・UVR・RPR・UPR・UFR・OFR・DSR・3E・ELRの整定値から、試験の入力と判定範囲を計算し、測定値を判定する。",
    "tags": "成績書 記録 コピー Excel 試験記録 保存 判定範囲 管理値 許容差 合格範囲 OCR GR DGR OVGR OVR UVR RPR UPR UFR OFR DSR 3E ELR 漏電リレー 過電圧 不足電圧 逆電力 不足電力 周波数 短絡方向 JIS オムロン 三菱 富士 K2ZC K2OV K2UV MVG MOV MUV K2CM K6EL 手入力 継電器の判定範囲電卓（13種類＋手入力） リレーの良否を計算（判定範囲）",
    "related": [
      "relay-test-reference.html",
      "relay-quickref.html",
      "ocr-tap-calculator.html"
    ]
  },
  {
    "path": "trigonometry.html",
    "title": "三角関数をまるごと",
    "category": "計算",
    "description": "sin・cos・tanから逆三角関数・加法定理・合成まで、単位円を動かしながら力率・インピーダンス角の計算と一緒に。",
    "tags": "三角関数 sin cos tan cot sec csc arctan atan2 ラジアン 加法定理 合成 単位円 力率 インピーダンス角 力率改善 三角関数をまるごと（cot・sec・csc・arctanまで）",
    "related": [
      "three-phase-sqrt3.html",
      "single-line-lab.html",
      "scott-transformer.html"
    ]
  },
  {
    "path": "v-connection-60.html",
    "title": "V結線60°のしくみ",
    "category": "保護・配線",
    "description": "電圧2相のリレー試験器で、V2を60°ずらすと三相の線間電圧がそろう理由を、ベクトル図を動かして確かめる。VT2台のV結線で120°がどこから来るかも、発電機から順に追える。",
    "tags": "V結線 60° -60° 120° 位相 三相 線間電圧 相順 正相順 逆相順 V1 COM V2 リレー試験器 NF RX47022 CPP1 不足電圧 ベクトル VT2台 発電機 極性 逆極性 190V V結線60°のしくみ（2相の試験器で三相を出す）",
    "related": [
      "three-phase-sqrt3.html",
      "relay-anchoko.html",
      "trigonometry.html"
    ]
  },
  {
    "path": "three-phase-sqrt3.html",
    "title": "三相の電力の√3は、どこから来る？",
    "category": "計算",
    "description": "P=√3VIcosθ の√3がどこから来るかを、120°ずつずれた3相の矢印と、線間電圧・相電圧の関係を動かして確かめる。",
    "tags": "√3 ルート3 三相 三相電力 線間電圧 相電圧 Y結線 Δ結線 スター デルタ ベクトル 120° 三相の電力の√3はどこから来る？",
    "related": [
      "trigonometry.html",
      "single-line-lab.html",
      "ct-calculator.html"
    ]
  },
  {
    "path": "cubicle-3d.html",
    "title": "キュービクル全体を3Dで見る",
    "category": "機器・動作",
    "description": "CB形の受電設備を360°回し、停電・復電の順番と、どこまで充電中かを確かめる。引込ケーブル・母線・変圧器の事故や雷で、どの機器が切れるかも。",
    "tags": "キュービクル 高圧受電設備 CB形 停電 復電 年次点検 操作順 充電部 保護協調 短絡接地 検電 波及事故 PAS VCT DS VCB LBS PC 3D",
    "related": [
      "zukan.html",
      "single-line-lab.html",
      "lightning-town.html"
    ]
  },
  {
    "path": "vmc-3d.html",
    "title": "VMC（真空電磁接触器）を3Dで見る",
    "category": "機器・動作",
    "description": "真空電磁接触器（固定形）の投入コイル・保持コイル・真空バルブを見て、制御電源の瞬断・低電圧・短絡・真空抜けを試す。",
    "tags": "VMC 真空電磁接触器 電磁接触器 保持コイル 投入コイル 常時励磁 LS1 真空バルブ 電動機 3D 分解 部品名 VMC単体",
    "related": [
      "vcs-3d.html",
      "motor-protection-relays.html",
      "zukan.html"
    ]
  },
  {
    "path": "pc-3d.html",
    "title": "PC（高圧カットアウト）を3Dで見る",
    "category": "機器・動作",
    "description": "磁器の箱のふたをフック棒で1相ずつ開閉し、過負荷で1本だけ切れたとき、短絡したときの違いをヒューズの種類ごとに確かめる。",
    "tags": "PC 高圧カットアウト プライマリカットアウト テンションヒューズ 限流ヒューズ 素通し 欠相 フック棒 300kVA 50kvar 3D 分解 部品名 高圧カットアウト（PC）",
    "related": [
      "lbs-pf-3d.html",
      "tr-3d.html",
      "zukan.html"
    ]
  },
  {
    "path": "uas-3d.html",
    "title": "UAS・UGS（地中線用）を3Dで見る",
    "category": "機器・動作",
    "description": "高圧キャビネットの中の地中線用SOG開閉器を見て、構内の地絡・短絡、ガス漏れの減圧ロック、湿気のトラッキングを試す。",
    "tags": "UAS UGS 地中線 高圧キャビネット ピラーボックス 減圧ロック SOG GR SO 第3回路 波及事故 トラッキング 3D 分解 部品名",
    "related": [
      "pas-vtla-3d.html",
      "lightning-town.html",
      "zukan.html"
    ]
  },
  {
    "path": "cable-3d.html",
    "title": "高圧ケーブルと端末を3Dで見る",
    "category": "機器・動作",
    "description": "CVTケーブルの7つの層と端末の電界緩和を見て、遮へい層の接地線とZCT、水トリー、残留電荷、絶縁抵抗のガード端子を試す。",
    "tags": "CVT CV 高圧ケーブル ケーブルヘッド CH 端末 ストレスコーン 遮へい層 接地線 ZCT 水トリー 残留電荷 絶縁抵抗 ガード G端子 3D 分解 部品名",
    "related": [
      "cable-termination-guide.html",
      "insulation-resistance-principle.html",
      "zct-3d.html"
    ]
  },
  {
    "path": "vct-3d.html",
    "title": "VCTと電力量計を3Dで見る",
    "category": "機器・動作",
    "description": "電気料金を測るVCTの中のVT2台・CT2台を見て、負荷と力率で計器の数字がどう変わるか、断路器を開いても充電中なことを確かめる。",
    "tags": "VCT MOF 電力需給用計器用変成器 電力量計 二電力計法 力率 合成変成比 封印 CT二次開放 充電部 3D 分解 部品名 VCT（MOF）と電力量計",
    "related": [
      "vt-withstand-3d.html",
      "ct-3d.html",
      "three-phase-sqrt3.html"
    ]
  },
  {
    "path": "zpd-3d.html",
    "title": "ZPD（零相電圧検出装置）を3Dで見る",
    "category": "機器・動作",
    "description": "零相電圧検出装置のしくみを見て、地絡の強さと出力、構内と構外、1相の断線、Y1・Y2の逆接続、ランク違いを試す。",
    "tags": "ZPD ZVT 零相電圧 V0 地絡方向継電器 DGR 7.6V 190V 5% 極性 残留電圧 ランク VOC-1MS2 K3P-M 3D 分解 部品名",
    "related": [
      "zct-3d.html",
      "evt-3d.html",
      "relay-basics.html"
    ]
  },
  {
    "path": "mold-tr-3d.html",
    "title": "モールド変圧器を3Dで見る",
    "category": "機器・動作",
    "description": "樹脂で固めた変圧器の中を見て、風をふさいだとき・過負荷の温度、タップの差替え、混触防止板のある・なしを試す。",
    "tags": "モールド変圧器 乾式 冷却 温度計 115℃ タップ 混触防止板 B種接地 トラッキング シート巻線 3D 分解 部品名",
    "related": [
      "tr-3d.html",
      "scott-3d.html",
      "zukan.html"
    ]
  },
  {
    "path": "ds-3d.html",
    "title": "DS（断路器）を3Dで見る",
    "category": "機器・動作",
    "description": "フック棒で開閉し、電流が流れたまま開くと何が起きるか、正しい順番、ラッチの外れを確かめる。",
    "tags": "DS 断路器 ブレード ラッチ フック棒 アーク インターロック 3D 分解 部品名 断路器（DS）",
    "related": [
      "zukan.html",
      "cubicle-3d.html",
      "vcb-3d.html"
    ]
  },
  {
    "path": "lbs-pf-3d.html",
    "title": "LBS・PF（負荷開閉器）を3Dで見る",
    "category": "機器・動作",
    "description": "主ブレードと補助ブレード、限流ヒューズ、ストライカによる3相の引外しを確かめる。",
    "tags": "LBS PF 負荷開閉器 限流ヒューズ ストライカ 欠相 3D 分解 部品名 PF付きLBS",
    "related": [
      "zukan.html",
      "cubicle-3d.html",
      "tr-3d.html"
    ]
  },
  {
    "path": "vcs-3d.html",
    "title": "VCS（真空電磁接触器）を3Dで見る",
    "category": "機器・動作",
    "description": "VMCに電力ヒューズを組み合わせたコンビネーションスイッチ。ラッチ式と常時励磁式、LS1・LS2の故障を試す。",
    "tags": "VCS VMC 真空電磁接触器 コンビネーションスイッチ 電力ヒューズ ラッチ 3D 分解 部品名",
    "related": [
      "zukan.html",
      "cubicle-3d.html",
      "vmc-3d.html"
    ]
  },
  {
    "path": "ct-3d.html",
    "title": "CT（変流器）を3Dで見る",
    "category": "機器・動作",
    "description": "貫通した一次側と二次巻線を見て、二次側を開いたとき・試験用端子の扱いを確かめる。",
    "tags": "CT 変流器 二次開放 短絡 K L k l 3D 分解 部品名",
    "related": [
      "zukan.html",
      "cubicle-3d.html",
      "ct-calculator.html"
    ]
  },
  {
    "path": "zct-3d.html",
    "title": "ZCT（零相変流器）を3Dで見る",
    "category": "機器・動作",
    "description": "3本の電流の合計を見るしくみと、よその地絡・電線の通し間違いを確かめる。",
    "tags": "ZCT 零相変流器 零相電流 地絡 もらい動作 3D 分解 部品名",
    "related": [
      "zukan.html",
      "cubicle-3d.html",
      "zpd-3d.html"
    ]
  },
  {
    "path": "tr-3d.html",
    "title": "油入変圧器を3Dで見る",
    "category": "機器・動作",
    "description": "鉄心・巻線・油・タップを見て、タップの切換え、油漏れ、逆昇圧を試す。",
    "tags": "変圧器 油入変圧器 タップ 絶縁油 逆昇圧 3D 分解 部品名",
    "related": [
      "zukan.html",
      "cubicle-3d.html",
      "mold-tr-3d.html"
    ]
  },
  {
    "path": "sc-3d.html",
    "title": "SC（進相コンデンサ）を3Dで見る",
    "category": "機器・動作",
    "description": "中の素子と放電抵抗を見て、切った直後の電荷、膨らみ、突入電流を試す。",
    "tags": "SC 進相コンデンサ 放電抵抗 残留電荷 力率 3D 分解 部品名 進相コンデンサ（SC）",
    "related": [
      "zukan.html",
      "cubicle-3d.html",
      "sr-3d.html"
    ]
  },
  {
    "path": "sr-3d.html",
    "title": "SR（直列リアクトル）を3Dで見る",
    "category": "機器・動作",
    "description": "ギャップ付き鉄心を見て、高調波による過熱と、温度センサの働きを試す。",
    "tags": "SR 直列リアクトル 高調波 突入電流 過熱 3D 分解 部品名 直列リアクトル（SR）",
    "related": [
      "zukan.html",
      "cubicle-3d.html",
      "sc-3d.html"
    ]
  },
  {
    "path": "scott-3d.html",
    "title": "スコットトランスを3Dで見る",
    "category": "機器・動作",
    "description": "M座とT座の巻線を見て、三相から単相2回路を取り出すしくみと、負荷の片寄りを確かめる。",
    "tags": "スコット結線 M座 T座 単相 不平衡 3D 分解 部品名 スコット結線変圧器",
    "related": [
      "zukan.html",
      "cubicle-3d.html",
      "scott-transformer.html"
    ]
  },
  {
    "path": "la-3d.html",
    "title": "LA（避雷器）を3Dで見る",
    "category": "機器・動作",
    "description": "直列ギャップと特性要素を見て、雷のときの働きと、接地外れ・劣化を試す。",
    "tags": "LA 避雷器 アレスタ サージ 続流 特性要素 接地 3D 分解 部品名 避雷器（LA）",
    "related": [
      "zukan.html",
      "cubicle-3d.html",
      "pas-vtla-3d.html"
    ]
  },
  {
    "path": "evt-3d.html",
    "title": "EVT（接地形計器用変圧器）を3Dで見る",
    "category": "機器・動作",
    "description": "EVTを360°回して分解し、U・V・Wを地絡させると三次に約190Vが出るしくみ、一次の接地外れ、試験器の190Vが高圧側へ昇圧する例を確かめる。",
    "tags": "EVT 接地形計器用変圧器 GPT オープンデルタ 制限抵抗 零相電圧 V0 190V 3D 分解 部品名 逆昇圧 鉄共振",
    "related": [
      "zukan.html",
      "withstand-connections.html",
      "ct-calculator.html"
    ]
  },
  {
    "path": "vcb-3d.html",
    "title": "VCB（真空遮断器）を3Dで見る",
    "category": "機器・動作",
    "description": "引出形VCBを360°回して、部品の名前を見て、分解して、レバーや67を動かすとどうなるかを確かめる。52aの故障例や真空バルブの断面も。",
    "tags": "VCB 真空遮断器 真空バルブ 引外しコイル トリップコイル 52a 補助スイッチ 操作機構 引出形 3D 分解 部品名 インターロック ポンピング防止 52X 蓄勢",
    "related": [
      "vcb-inspection-guide.html",
      "zukan.html",
      "relay-test-flow.html"
    ]
  },
  {
    "path": "pas-vtla-3d.html",
    "title": "PAS（VT・LA内蔵）を3Dで見る",
    "category": "機器・動作",
    "description": "PASを360°回して分解し、構内の地絡・短絡でSOGがいつ開くか、制御電源なし・接地外れ・雷でどうなるかを試す。耐圧試験のつかみ忘れも。",
    "tags": "PAS VT内蔵 LA内蔵 柱上気中開閉器 ZCT 短絡クリップ 耐圧試験 3相一括 つかみ忘れ 3D SOG GR SO 過電流ロック 蓄勢トリップ 波及事故 もらい動作 分解 部品名 VT・LA内蔵PAS",
    "related": [
      "ac-withstand-test-simulator.html",
      "vt-water-analogy.html",
      "withstand-connections.html"
    ]
  },
  {
    "path": "vt-withstand-3d.html",
    "title": "VT（計器用変圧器）を3Dで見る",
    "category": "測定・点検",
    "description": "VT単体の耐圧試験で一次のU–Vを短絡する理由を、3つの結線を切り替えて3Dで確かめる。",
    "tags": "VT 計器用変圧器 耐圧試験 絶縁耐力試験 U-V短絡 一次巻線 ヒューズ 3D VT単体の耐圧試験を3Dで見る",
    "related": [
      "withstand-connections.html",
      "ac-withstand-test-simulator.html",
      "vt-water-analogy.html"
    ]
  },
  {
    "path": "vt-water-analogy.html",
    "title": "ケーブルはよくて、PASがだめな理由",
    "category": "測定・点検",
    "description": "耐圧試験の3相一括で、ケーブル上端はつかまなくてよいのにPASのU・V・Wはつかむ理由を、水の道にたとえて図で比べる。",
    "tags": "耐圧試験 3相一括 PAS VT ケーブル 短絡クリップ つかみ忘れ 充電電流 たとえ ケーブルはよくてVTがだめな理由",
    "related": [
      "ac-withstand-test-simulator.html",
      "pas-vtla-3d.html",
      "withstand-connections.html"
    ]
  }
];
