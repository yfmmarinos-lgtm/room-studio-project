# Room Studio — 自分専用 3Dルームシミュレーター

間取りを作成し、家具を自由に配置し、3Dで確認し、実際に部屋の中を歩いているような視点（Walk Mode）で確認できる、個人利用専用のWebアプリです。Homestyler や Planner 5D のような操作感を、Apple風のミニマルなUIで再構成しています。

ログイン・会員登録・クラウド保存・共有機能・課金・管理画面は一切なく、データはブラウザの LocalStorage または JSON ファイルとして保存します。

---

## 主な機能

- **間取りテンプレート**: 1R / 1K / 1LDK / 2LDK / 3LDK / 自由作成
- **2D間取りエディタ**
  - 壁の描画・端点ドラッグでの長さ変更・削除
  - 部屋サイズ・天井高さの変更
  - ドア・窓の設置
  - **部屋の分割**（縦/横に分割し、バスルーム・洗面所・トイレ・収納などを簡単に作成）
  - 家具の表示切り替え・その場でのドラッグ移動
- **3D表示**（俯瞰のドールハウスビュー）
  - 2Dの間取りデータをリアルタイムに反映（壁・床・ドア/窓の開口）
  - マウス/タッチのドラッグでカメラ回転、ホイール/ピンチでズーム
- **家具配置・編集**
  - カタログからの追加、ドラッグ移動、回転、サイズ変更、設置高さ変更、コピー、削除
  - 壁への自動スナップ、床への自動配置
  - 実在の商品を登録できるデータ構造（商品名・メーカー・価格・サイズ・画像URL・商品URL・将来のGLBモデルURL）
- **Walk Mode**（一人称視点）
  - PC: WASD移動 + ドラッグで視点操作
  - スマホ: 画面下の仮想スティックで移動 + スワイプで視点操作
  - 壁との簡易衝突判定、現在いる部屋名のリアルタイム表示
- **保存機能**
  - LocalStorageへの保存・呼び出し
  - JSONファイルとしての書き出し・読み込み
- **スクリーンショット**: 2D / 3D / Walk のいずれの画面もPNG画像として保存可能

---

## 技術スタック

| 分類 | 使用技術 |
|---|---|
| フレームワーク | Next.js 14 (App Router) / React 18 / TypeScript |
| スタイリング | Tailwind CSS |
| 3D描画 | three.js / React Three Fiber / @react-three/drei |
| 状態管理 | Zustand |
| アイコン | lucide-react |
| 保存 | LocalStorage / JSONエクスポート・インポート |

> 当初の設計では `@react-three/rapier` による物理演算も検討していましたが、v1では壁との衝突判定を自前の幾何計算（`src/lib/geometry/collision.ts`）でシンプルに実装しています。より高度な物理挙動（家具同士の衝突など）が必要になった場合の拡張ポイントとして残しています。

---

## セットアップ・起動方法

```bash
# 依存パッケージのインストール
npm install

# 開発サーバーの起動（http://localhost:3000）
npm run dev

# 本番ビルド
npm run build
npm start
```

Node.js 18以降を推奨します。

---

## フォルダ構成

```
src/
├─ app/                     # Next.js App Router
│  ├─ page.tsx              # ホーム画面
│  ├─ editor/page.tsx       # 編集画面
│  ├─ layout.tsx
│  └─ globals.css
├─ components/
│  ├─ home/                 # ホーム画面関連
│  ├─ editor/                # ツールバー・サイドバー・インスペクター等
│  ├─ viewport2d/            # 2D間取りエディタ（SVGベース）
│  ├─ viewport3d/            # 3D/Walk表示（React Three Fiber）
│  └─ ui/                    # 共通UIパーツ
├─ stores/                   # Zustandストア（部屋/家具/カタログ/UI/プロジェクト）
├─ lib/
│  ├─ geometry/               # 壁生成・衝突判定・テンプレート生成などの純粋関数
│  ├─ storage/                 # LocalStorage・JSON入出力
│  ├─ constants/                # テンプレート・カテゴリ等の定数
│  ├─ idGenerator.ts
│  ├─ walkInput.ts             # Walk Mode用の入力状態
│  └─ useIsMobile.ts / useRoomStoreHasData.ts
├─ types/                     # 型定義（部屋・家具・プロジェクト）
└─ data/
   └─ furniture-catalog.json  # 家具マスタデータ（自分で追加・編集可能）
```

---

## 家具データの追加・編集

`src/data/furniture-catalog.json` を編集することで、実在の商品を登録できます。各家具は以下の項目を持てます。

```json
{
  "id": "sofa-2",
  "name": "3人掛けソファ",
  "category": "sofa",
  "brand": "○○家具店",
  "price": 98000,
  "color": "#8B7355",
  "size": { "width": 2.0, "depth": 0.85, "height": 0.8 },
  "imageUrl": "https://example.com/sofa.jpg",
  "productUrl": "https://example.com/products/sofa-2",
  "modelUrl": null
}
```

`modelUrl` にGLBファイルのURLを設定できる構造にしてあり、将来的に3Dモデルを差し替えられるようにしています（v1では未対応。現状はサイズに応じた色付きボックスで表示されます）。

アプリ上でも「収納」カテゴリと同様に、`useCatalogStore` を通じてブラウザに保存されるカスタム家具を追加できる仕組みを用意しています（`addCustomItem` / `removeCustomItem`）。今後、UIからの直接登録フォームを追加することで、ノーコードでの商品登録にも対応できます。

---

## 既知の制限・今後の拡張候補

- 部屋は軸に平行な矩形（長方形）としてのみ管理しているため、L字型など自由な多角形の部屋は非対応です。「部屋を分割」機能を繰り返すことで、実用上はバス・洗面・収納などを組み合わせて作成できます。
- Walk Mode の視点操作はドラッグ操作方式です。デスクトップ向けにポインターロック（クリックでカーソルを固定するFPS風操作）を追加することで、より没入感のある操作に発展させられます。
- 床・壁の素材変更、実際の写真からのテクスチャ生成、照明プリセットは今後の拡張ポイントとして設計上の余地を残しています（`InspectorPanel` の「部屋設定」タブに導線を用意済み）。
- Undo/Redo は現状未実装です（ツールバーにボタンのみ用意）。`zustand/middleware` の temporal機能（zundo等）の導入で対応可能です。
- AIレイアウト提案・VR/AR対応・日当たりシミュレーション・実商品連携・フォトリアルレンダリングは将来の拡張候補です。

---

## ライセンス・利用について

個人利用を前提としたプロジェクトです。商用配布・再配布を行う場合は、使用しているOSSライブラリ（three.js, React Three Fiber, Zustand, lucide-react 等）のライセンスをご確認ください。
