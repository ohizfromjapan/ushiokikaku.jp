/* 公開前の設定：空文字を実際のURL・メールアドレスに変更してください。
   URLが未設定の場合、無関係な外部ページに飛ばず案内を表示します。 */
window.SITE_CONFIG = {
  // ロゴPNGをassetsに置き、ここへファイル名を指定すると全ページで反映します。
  logo: { src: 'assets/ushio-logo-header.png', alt: 'ウシオ企画', width: 250 },
  footerLogo: { src: 'assets/ushio-logo-footer.png', alt: 'ウシオ企画', width: 245 }, // 例：src: 'assets/logo.png'
  // 横長実績画像。mobileImageは省略可。実績へ差し替えたらcaptionも変更してください。
  works: {
    image: 'assets/works-top.jpg',
    mobileImage: '',
    alt: 'オリジナルウエアを着用したチームの集合写真',
    caption: '',
    url: 'https://online.fliphtml5.com/ushiokikaku/jodw/' // 外部の実績サイトのHTTPS URL
  },
  lineUrl: 'https://lin.ee/QGuuy7H', // 例：LINE公式アカウントで発行した https://lin.ee/... のURL
  contactEmail: 'yamasakioka@gmail.com', // メールソフトで送る場合の宛先
  formEndpoint: 'https://formsubmit.co/ajax/yamasakioka@gmail.com', // FormSubmitの公式AJAX窓口。初回は受信先のメール確認が必要
  related: [
    {title:'字の達人',description:'プロの書道家が手がける、思いのこもったハンドレタリング。',label:'筆のちから',url:'https://ji-no-tatsujin.com/',image:'assets/ji-no-tatsujin-title.png',imageEffect:'zoom-dark'},
    {title:'アパレルブランド立ち上げ・運営代行',description:'「在庫リスクゼロで始める」あなたのブランドづくり。',label:'YOUR BRAND',url:'',image:'assets/related-apparel.png',imageEffect:'zoom-dark',imageFit:'cover'},
    {title:'ReLife basketball academy',description:'コートの内外で輝く人材を育てる。大阪府貝塚市を拠点に活動するバスケットボールアカデミー。',label:'ReLife academy',url:'https://relife-basketball.com',image:'assets/related-academy.jpg',imageEffect:'zoom-dark',imageFit:'cover'},
    {title:'ReLife｜リライフ アパレル',description:'',label:'ReLife',url:'https://relife-apparel.stores.jp/',image:'assets/relife-title.jpg',imageEffect:'zoom-dark',imageFit:'cover'},
    {title:'屋内外看板・サイン施工支援',notice:'LINEまたはフォームより直接お問い合わせください。3営業日以内に、担当者より折り返しご連絡をいたします。',description:'看板・サインの施工支援、ご相談はこちら。',label:'SIGN DESIGN',url:'',image:'assets/related-sign.png',imageEffect:'zoom-dark',imageFit:'cover'},
    {title:'超初心者向けデザインスキル講義',notice:'身につけたAdobeスキルは、特別で一生物です。\n「事務社員にデータチェックを任せたい」\n「カリキュラムにIllustrator/Photoshopを使った授業を導入したい」など\n目的に合わせたプログラムを構成し、最短距離で導きます。\n\nオフライン講義のご相談は\nLINEまたはフォームより直接お問い合わせください。',description:'「Adobeって何？」からゴールを目指す。講義のご依頼はこちら。',label:'HELLO, DESIGN',url:'',image:'assets/related-lesson.png',imageEffect:'zoom-dark',imageFit:'cover'}
  ]
};
