import {usePurchaseProfile} from './usePurchaseProfile'
import {buyerCopy} from './buyer-copy'
import './buyer-note.css'
import { equipment } from './plant-summary'
import { Workshop, Factory } from '#page-components'
import { productFamily, classificationFor } from './product-classification'
import { CollectionLinks, ProductBuyingLinks } from './CollectionLinks'
import { collections, collectionFor } from './collections'
import { Suspense, useEffect, useRef, useState } from 'react'
import './quote-prep.css'
import { ContainerLinerSections, Privacy, ProductPurchaseSummary, ProductPurchaseDetails, NonwovenPurchaseSummary, BuyerQuestions, TrolleyBagSections, WineBagSections, ExpandedOrderGuide, ExpandedComparisonGuide, ExpandedIceGuide, ExpandedGuide, PalletCoverSections, DrumCoverSections, DrumCoverPurchaseIntro, DrumCoverConsiderations, IBCCoverSections, CageCoverSections, BubbleRollSections, InsulationRollSections, CustomerBrands, CollectionPage, BoxLinerApplications, Quality, HomeHero, CollectionShowcase, ReferenceNote, IceCreamDetails, PaperDeliveryDetails, BeverageDetails, MealPrepDetails, MailerDetails, CateringDetails, OrderReference, CustomizationOrderOptions, CatalogPage, Enquiry, ProductSections, EditorialArticlePage, GuidesArchive, IndustryArchive } from '#page-components'
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Globe2, Layers3, MapPin, Menu, PackageCheck, Snowflake, X } from 'lucide-react'
import { bags, brand, faq, guides, tx, languages, locales, type Bag, type Lang } from './data'
import { base, href, resolveRoute } from './routes'
import BagDrawing from './BagDrawing'
import { ProductCard, SelectionDetails, MaterialComparison, ProductColourComparison } from './Catalog'
import { responsiveImage } from './responsive-images'
import BackToTop from './BackToTop'
import AnalyticsConsent from './AnalyticsConsent'
import ProductGallery from './ProductGallery'
import DocumentationLink from './DocumentationLink'
import { commercialProfile, commercialFAQ, productEnquiryFAQ } from './commercial-data'
import { Process, ProcessSection, GuidesSection, GuideMeta, GuideSources, FAQ, FAQSection } from './BuyerResources'

type Props={lang:Lang}
const l=(lang:Lang,en:string,zh:string)=>tx(en,zh)[lang]
function Logo({lang}:{lang:Lang}) {
  return <a className="logo" href={href('/',lang)} aria-label={l(lang,'YUANEN home','远恩首页')}>
    <img className="brand-logo" src={`${import.meta.env.BASE_URL}${brand.logo.file}`} alt={tx('YUANEN logo','远恩 YUANEN 品牌标志','Logotipo de YUANEN')[lang]} loading="eager" {...responsiveImage(brand.logo.file,'(max-width:360px) 146px, (max-width:650px) 168px, 216px')} />
  </a>
}
function quotePath(lang:Lang, slug?:string) {
  const contact=href('/contact/',lang)
  return slug ? contact+'?bag='+encodeURIComponent(slug) : contact
}
function Header({lang,path,enquiryBag,quoteSlug}:{lang:Lang;path:string;enquiryBag:string;quoteSlug?:string}) {
  // Only these two catalogues have verified domestic equivalents (24 + 6 styles).
  const style = lang==='zh' && bags.find(b=>path==='/products/'+b.slug+'/')
  const localProduct = style && (style.collection==='yuanen-2026' || style.collection==='yuanen-photos-2026') && brand.domesticSite+'product/'+style.slug+'/'
  const languageQuery=path==='/contact/'&&bags.some(item=>item.slug===enquiryBag)
    ? `?${new URLSearchParams({bag:enquiryBag})}` : ''
  const [open,setOpen]=useState(false)
  const header=useRef<HTMLElement>(null)
  const [ranges,expand]=useState(false)
  const trigger=useRef<HTMLButtonElement>(null)
  const [interactive,setInteractive]=useState(false)
  useEffect(()=>{
    // Keep the menu open when the pointer arrived before hydration.
    if(matchMedia('(min-width:961px) and (hover:hover)').matches &&
       trigger.current?.parentElement?.matches(':hover'))expand(true)
    setInteractive(true)
  },[])
  useEffect(()=>{
    const close=()=>{
      setOpen(false);expand(false)
      header.current?.querySelector('details')?.removeAttribute('open')
    }
    const outside=(e:Event)=>{if(!header.current?.contains(e.target as Node))close()}
    const escape=(e:KeyboardEvent)=>{
      if(e.key!=='Escape')return
      if(ranges){expand(false);trigger.current?.focus();return}
      if(open)header.current?.querySelector<HTMLButtonElement>('.menu-button')?.focus()
      close()
    }
    document.addEventListener('pointerdown',outside)
    document.addEventListener('focusin',outside)
    document.addEventListener('keydown',escape)
    const screen=matchMedia('(max-width:960px)')
    screen.addEventListener('change',close)
    return ()=>{
      document.removeEventListener('pointerdown',outside)
      document.removeEventListener('focusin',outside)
      document.removeEventListener('keydown',escape)
      screen.removeEventListener('change',close)
    }
  },[open,ranges])
  const nav=[['/products/',l(lang,'Products','产品中心')],['/applications/',l(lang,'Applications','应用场景')],['/customization/',l(lang,'Customization','定制服务')],['/about/',l(lang,'Our factory','实力工厂')],['/guides/',l(lang,'Resources','采购指南')]]
  return <><div className="topline"><div className="container"><span>{l(lang,'INSULATED PACKAGING · MADE IN CHINA','保温包装 · 中国制造')}</span>{lang==='zh' ? <a className="domestic-link" href={localProduct || brand.domesticSite}>{localProduct ? '国内采购 · 查看此款' : '国内采购 · 远恩官网'} <span aria-hidden="true">→</span></a> : <span>{l(lang,'WENZHOU · SHANDONG · HUNAN','温州 · 山东 · 湖南 | 三地生产布局')}</span>}</div></div><header className="header" ref={header}><div className="container header-inner"><Logo lang={lang}/><nav className={open?'nav is-open':'nav'} id="main-navigation" aria-label={l(lang,'Main navigation','主导航')}>
      <div className="ye-ranges" data-interactive={interactive || undefined}
        onPointerOver={e=>{if(!ranges&&e.pointerType==='mouse'&&matchMedia('(min-width:961px)').matches){expand(true);header.current?.querySelector('details')?.removeAttribute('open')}}}
        onPointerLeave={e=>{if(e.pointerType==='mouse'&&!e.currentTarget.querySelector(':focus-visible'))expand(false)}}
        onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))expand(false)}}>
        <a href={href('/products/',lang)} aria-current={/^\/(products|collections)\//.test(path)?'page':undefined}>{nav[0][1]}</a>
        <button ref={trigger} type="button" aria-controls="ye-list" aria-expanded={ranges} aria-label={tx('Product categories','产品分类','Categorías de productos')[lang]} onClick={()=>expand(!ranges)}><ChevronDown size={15}/></button>
        <div id="ye-list" hidden={!ranges}>{collections.map(c=><a key={c.slug} href={href('/collections/'+c.slug+'/',lang)}>{c.name[lang]}</a>)}</div>
      </div>
      {nav.slice(1).map(([url,label])=><a key={url} href={href(url,lang)} aria-current={path.startsWith(url)?'page':undefined}>{label}</a>)}<a className="nav-mobile-contact" href={quotePath(lang,quoteSlug)}>{l(lang,'Request a quote','询价定制')}<ArrowUpRight size={16}/></a></nav><div className="header-actions"><details className="language-switch" onToggle={e=>{if(e.currentTarget.open){setOpen(false);expand(false)}}}><summary aria-label={l(lang,'Language','语言')}><Globe2 size={16}/>{locales[lang].short}<ChevronDown size={12}/></summary><div className="language-options">{languages.map(language=><a key={language} href={`${href(path==='/buying-questions/'&&language!=='en'?'/guides/':path,language)}${languageQuery}`} lang={locales[language].tag} aria-label={locales[language].label} hrefLang={path==='/buying-questions/'?undefined:locales[language].tag} aria-current={language===lang?'true':undefined}>{locales[language].label}</a>)}</div></details><a className="button primary header-quote" href={quotePath(lang,quoteSlug)}>{l(lang,'Request a quote','询价定制')}<ArrowUpRight size={16}/></a><button className="icon-button menu-button" aria-expanded={open} aria-controls="main-navigation" aria-label={l(lang,open?'Close menu':'Open menu',open?'关闭菜单':'打开菜单')} onClick={()=>{expand(false);setOpen(!open);header.current?.querySelector("details")?.removeAttribute("open")}}>{open?<X/>:<Menu/>}</button></div></div></header></>
}
function Footer({ lang, quoteSlug }: Props & {quoteSlug?:string}) {
  return <footer className="footer"><div className="container">
    <div className="footer-top">
      <div>
        <Logo lang={lang} />
        <p>{l(lang, 'Packaging that carries your brand.\nExpertise that carries your business.', '让包装承载品牌，\n让专业支持业务。')}</p>
        <div className="footer-social">
          <a className="footer-social-link" href="https://www.facebook.com/yuanenbag" target="_blank" rel="noopener noreferrer" aria-label={tx('YUANEN on Facebook', '远恩 Facebook 主页', 'YUANEN en Facebook')[lang]}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M13.7 20v-7h2.4l.4-2.8h-2.8V8.5c0-.8.3-1.3 1.4-1.3h1.5V4.7c-.3 0-1.2-.1-2.2-.1-2.3 0-3.8 1.4-3.8 3.9v1.7H8V13h2.6v7h3.1Z" /></svg>
          </a>
          <a className="footer-social-link" href="https://www.instagram.com/yuanenbag/" target="_blank" rel="noopener noreferrer" aria-label={tx('YUANEN on Instagram', '远恩 Instagram 主页', 'YUANEN en Instagram')[lang]}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="17.5" cy="6.5" r="1" /></svg>
          </a>
        </div>
      </div>
      <div><span className="footer-label">{l(lang, 'EXPLORE', '探索远恩')}</span><a href={href('/products/', lang)}>{l(lang, 'Product families', '产品分类')}</a><a href={href('/about/', lang)}>{l(lang, 'Factory & capabilities', '工厂与实力')}</a><a href={href('/customization/', lang)}>{l(lang, 'Customization', '定制流程')}</a></div>
      <div><span className="footer-label">{l(lang, 'RESOURCES', '采购支持')}</span><a href={href('/quality/', lang)}>{tx('Quality & documentation', '质量与资料', 'Calidad y documentación')[lang]}</a>{guides.map(guide => <a key={guide.slug} href={href(`/guides/${guide.slug}/`, lang)}>{guide.title[lang]}</a>)}<a href={quotePath(lang,quoteSlug)}>{l(lang, 'Prepare an enquiry', '准备询价')}</a></div>
      <div className="footer-contact-summary">
        <span className="footer-label">{tx('CONTACT', '联系我们', 'CONTACTO')[lang]}</span>
        <p>{lang === 'zh' ? brand.chineseName : 'Wenzhou Yuanen Crafts Co., Ltd.'}<br />{l(lang, 'Longgang, Wenzhou · China', '中国 · 温州龙港')}</p>
        {lang==='zh' && <a href={brand.domesticSite}>远恩国内官网 · www.yuanenbag.cn</a>}
        {brand.email && <a href={`mailto:${brand.email}`}>{brand.email}</a>}
        <p><a href={`tel:${brand.phones[0].replace(/\s/g, '')}`}>{brand.phones[0]}</a>{brand.whatsapp && <> · <a href={`https://wa.me/${brand.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">WhatsApp</a></>}</p>
        <p>{tx('Mon–Sat · 08:00–18:00', '周一至周六 · 08:00–18:00', 'Lun–sáb · 08:00–18:00')[lang]}<br />{tx('Beijing time · UTC+8', '北京时间 · UTC+8', 'Hora de Pekín · UTC+8')[lang]}</p>
        <a href={quotePath(lang,quoteSlug)} className="footer-contact">{tx('Office & contact details', '办公地址与完整联系方式', 'Oficina y datos de contacto')[lang]}<ArrowUpRight size={16} /></a>
      </div>
    </div>
    <div className="footer-bottom"><span>© 2026 YUANEN. {l(lang, 'All rights reserved.', '保留所有权利。')}</span><span><a href={href('/privacy/', lang)}>{l(lang, 'Privacy', '隐私说明')}</a><span>{l(lang, 'Thoughtfully made. Carefully delivered.', '用心制造，认真交付。')}</span></span></div>
  </div></footer>
}
export function Breadcrumbs({lang,items}:{lang:Lang;items:{text:string;url?:string}[]}){return <nav className="breadcrumbs" aria-label={l(lang,'Breadcrumb','面包屑导航')}><a href={href('/',lang)}>{l(lang,'Home','首页')}</a>{items.map((i,index)=><span key={index}><span aria-hidden="true">/</span>{i.url?<a href={href(i.url,lang)}>{i.text}</a>:<span aria-current="page">{i.text}</span>}</span>)}</nav>}
export function SectionTitle({eyebrow,title,text,children}:{eyebrow:string;title:string;text?:string;children?:React.ReactNode}){return <div className="section-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{text&&<p>{text}</p>}</div>{children}</div>}
export function Stats({lang}:Props){return <div className="stats"><div><strong>10<span>+</span></strong><span>{l(lang,'Years of packaging experience','年包装行业经验')}</span></div><div><strong>{l(lang,'28,800','28,800')}<span>m²</span></strong><span>{l(lang,'Across three locations','三地生产布局面积')}</span></div><div><strong>{l(lang,'3M','300万')}<span>+</span></strong><span>{l(lang,'Pieces daily capacity¹','件日产能¹')}</span></div></div>}
export function CapacityNote({lang}:Props){return <p className="capacity-note">{l(lang,'¹ Company-confirmed capacity. Actual output and lead time depend on product specifications and the production schedule.','¹ 产能数据经公司确认。实际产出及交期取决于产品规格与生产排期。')}</p>}
function BagCard({bag,lang,index}:{bag:Bag;lang:Lang;index:number}) {return <ProductCard bag={bag} lang={lang} index={index}/>}
function ProductGrid({lang,limit}:{lang:Lang;limit?:number}) {return <div className="product-grid">{(limit?bags.slice(0,limit):['self-seal-non-woven-milk-tea-bags','gusseted-self-seal-foil-bags','square-zipper-cake-cooler','water-fill-ice-packs','self-seal-non-woven-food-service-bags','self-seal-non-woven-cake-bags'].map(slug=>bags.find(b=>b.slug===slug)!)).map((bag,index)=><BagCard key={bag.slug} bag={bag} lang={lang} index={index}/>)}</div>}
export function CTA({lang,quoteSlug}:Props & {quoteSlug?:string}){return <section className="cta-section"><div className="container"><span className="eyebrow">{l(lang,'YOUR BRAND. YOUR SPECIFICATION.','您的品牌，您的定制方案。')}</span><h2>{quoteSlug&&lang==='en'?'Have a drawing or a sample photo?':l(lang,'Discuss Your Packaging Requirements','咨询您的包装采购需求')}</h2><a className="button light" href={quotePath(lang,quoteSlug)}>{quoteSlug?tx('Request a quote for this product','咨询这款产品','Cotizar este producto')[lang]:l(lang,'Tell us about your project','告诉我们您的需求')}<ArrowUpRight size={18}/></a></div><div className="cta-line" aria-hidden="true"/></section>}
function Home({lang}:Props) {
  const t=(en:string,zh:string)=>l(lang,en,zh)
  return <>
    <HomeHero lang={lang}/>
    <CollectionShowcase lang={lang}/>
    <section className="factory-feature"><div className="container feature-grid"><div className="feature-photo"><img className="factory-photo" src={import.meta.env.BASE_URL+'images/factory/2026/press-run.webp'} {...responsiveImage('images/factory/2026/press-run.webp','(max-width:960px) 94vw, 55vw')} loading="lazy" decoding="async" alt={tx('Operator handling printed material at the press','操作员在印刷机旁整理印刷材料','Operario en la prensa de impresión')[lang]}/><span className="photo-caption">{tx('YUANEN · Printing workshop','远恩 · 印刷车间','YUANEN · Taller de impresión')[lang]}</span></div><div className="feature-copy"><h2>{tx('Printing your logo','走进远恩印刷车间','Nuestro taller de impresión')[lang]}</h2><p>{tx('At our Longgang workshop, we print the material in rolls, then cut it into panels. On a finished sample, check where your logo sits when the bag is full and the handles are upright.','在温州龙港的车间里，卷材先印刷，再裁切、制袋。正式生产前，您可以拿着样袋核对颜色、标志大小和提手位置。','En nuestro taller de Longgang, en Wenzhou, imprimimos el material antes de cortar y confeccionar las bolsas. Con una muestra puede comprobar el color, el tamaño del logotipo y la posición de las asas.')[lang]}</p><p>{equipment[lang]}</p><a className="text-link" href={href('/about/',lang)}>{tx('See the production line','了解工厂与生产实力','Ver la línea de producción')[lang]}<ArrowUpRight size={18}/></a><div className="ye-more">{[['/customization/',tx('Custom orders','定制流程','Pedidos a medida')],['/guides/bag-material-comparison/',tx('Compare materials','对比材料','Comparar materiales')],['/quality/',tx('Quality checks','质量检查','Control de calidad')]].map(([path,label])=><a key={String(path)} href={href(String(path),lang)}>{typeof label==='string'?label:label[lang]}</a>)}</div><div className="feature-location"><MapPin size={18}/><span>WENZHOU · SHANDONG · HUNAN</span></div></div></div></section>
    <div className="container stats-wrap"><Stats lang={lang}/><CapacityNote lang={lang}/></div>
    <section className="new-products"><div className="section container"><div className="section-heading"><h2>{tx('A closer look at six samples','袋型与冰袋实拍','Bolsas y acumuladores de frío')[lang]}</h2><a className="text-link" href={href('/products/',lang)}>{tx('All products','全部产品','Ver productos')[lang]}<ArrowRight size={17}/></a></div><ProductGrid lang={lang}/></div></section>
    <CustomerBrands lang={lang}/>
    <ProcessSection lang={lang}/>
    <GuidesSection lang={lang}/>
    <FAQSection lang={lang}/><CTA lang={lang}/>
  </>
}
function Catalog({lang}:Props){return <CatalogPage lang={lang}/>}
function relatedScore(candidate:Bag,current:Bag){const a=classificationFor(candidate),b=classificationFor(current);return (a.family===b.family?30:0)+(a.material===b.material&&a.material!=='to-confirm'?10:0)+(candidate.uses?.filter(u=>current.uses?.includes(u)).length||0)}
function ProductPage({bag,lang}:{bag:Bag;lang:Lang}){
 const profile=usePurchaseProfile(bag.slug)
 const copy=profile.english
 if(lang==='en') bag={...bag,name:{...bag.name,en:copy.name},material:{...bag.material,en:copy.material},question:{...bag.question,en:copy.question},answer:{...bag.answer,en:copy.answer}}
 useEffect(()=>{if(lang==='en')document.title=copy.name+' | YUANEN'},[lang,copy.name])
 const collection=collectionFor(bag);const commercial=commercialProfile(bag.slug);const t=(en:string,zh:string)=>l(lang,en,zh);const illustrated=lang==='en'&&copy.illustrated
 const specs=[[t('Product family','产品系列'),bag.short[lang]],[t('Material structure','材质结构'),illustrated?copy.material+'. '+profile.construction.en:bag.material[lang]],[t('Typical applications','常见用途'),bag.use[lang]],[t('Dimensions & quantity','尺寸与数量'),bag.slug==='self-seal-non-woven-delivery-bags'?tx('5 standard sizes; custom dimensions from 5,000 pcs','5 种常规尺寸；改尺寸需专版定制，5,000 个起','5 medidas estándar; medidas a pedido desde 5.000 unidades')[lang]:commercial?.fixedSizes?tx('Existing sizes; printing customization only','现有尺寸；仅定制印刷','Medidas existentes; solo impresión a pedido')[lang]:illustrated?profile.measure.en:lang==='en'?profile.label.en:tx('See the measurement and fit guide below','见下方测量与适配说明','Consulte la guía de medidas y ajuste')[lang]],[t('Printing & branding','印刷与品牌'),lang==='en'?'Share the artwork and mark where it should go':t('Artwork and process to be confirmed','图稿与工艺待确认')],...(commercial?[[tx('Minimum order','最低起订量','Pedido mínimo')[lang],commercial.moq[lang]],[tx('Production lead time','生产交期','Plazo de producción')[lang],commercial.lead[lang]],[tx('Unit price','产品单价','Precio unitario')[lang],tx('By written quotation','以正式报价单为准','Según cotización escrita')[lang]]]:[[lang==='en'?'Price and lead time':t('MOQ, price & lead time','起订量、价格与交期'),lang==='en'?'Tell us the size, quantity and destination for a quote':t('Quoted against confirmed specifications','确认规格后报价')]])];const intro=<><span className="eyebrow">{bag.short[lang]}</span><h1>{bag.name[lang]}</h1><ProductPurchaseSummary bag={bag} lang={lang} introOnly/><ProductPurchaseSummary bag={bag} lang={lang}/></>;return <><section className="container page-section product-page"><Breadcrumbs lang={lang} items={[{text:t('Products','产品中心'),url:'/products/'},...(collection?[{text:collection.name[lang],url:`/collections/${collection.slug}/`}]:[]),{text:bag.short[lang]}]}/><div className="product-detail"><div className="product-copy product-intro">{intro}</div><ProductGallery bag={bag} lang={lang}/><div className="product-copy product-specifications"><div className="spec-table">{[...specs.slice(5),...specs.slice(0,5)].map(([key,value])=><div key={key}><span>{key}</span><strong>{value}</strong></div>)}</div></div></div><ReferenceNote bag={bag} lang={lang}/><ProductColourComparison bag={bag} lang={lang}/>{bag.slug==='insulated-shipping-container-liners'?<ContainerLinerSections lang={lang}/>:bag.slug==='insulated-shopping-trolley-bags'?<TrolleyBagSections lang={lang}/>:bag.slug==='insulated-wine-bags'?<WineBagSections lang={lang}/>:bag.slug==='insulated-drum-covers'?<DrumCoverSections lang={lang}/>:bag.slug==='insulated-ibc-covers'?<IBCCoverSections lang={lang}/>:bag.slug==='insulated-roll-cage-covers'?<CageCoverSections lang={lang}/>:bag.slug==='foil-bubble-insulation-rolls'?<BubbleRollSections lang={lang}/>:bag.slug==='epe-foam-foil-insulation-rolls'?<InsulationRollSections lang={lang}/>:bag.slug==='insulated-pallet-covers'?<PalletCoverSections lang={lang}/>:<ProductSections bag={bag} lang={lang}/>}{bag.slug==='foil-insulated-box-liners'&&<BoxLinerApplications lang={lang}/> }{bag.slug==='insulated-ice-cream-delivery-bags'&&<IceCreamDetails lang={lang}/>}{bag.slug==='paper-insulated-delivery-bags'&&<PaperDeliveryDetails lang={lang}/>}{bag.slug==='insulated-beverage-delivery-bags'&&<BeverageDetails lang={lang}/>}{bag.slug==='insulated-meal-prep-bags'&&<MealPrepDetails lang={lang}/>} {bag.slug==='self-adhesive-foil-bags'&&<MailerDetails lang={lang}/>} {bag.slug==='insulated-catering-bags'&&<CateringDetails lang={lang}/>}<ProductPurchaseDetails bag={bag} lang={lang}/><ProductBuyingLinks bag={bag} lang={lang}/><section className="detail-section"><SectionTitle eyebrow={t('SPECIFY IT WELL','把规格说清楚')} title={t('What to confirm before production','生产前需要确认什么')}/><div className="considerations">{bag.slug==='insulated-drum-covers'?<DrumCoverConsiderations lang={lang}/>:bag.considerations.map((c,i)=><div key={c.en}><span>0{i+1}</span><p>{c[lang]}</p></div>)}</div></section><section className="detail-section faq-section"><div><span className="eyebrow">{t('BUYER’S QUESTION','采购问答')}</span><h2>{bag.slug==='insulated-pallet-covers'?tx('Pallet cover questions','托盘保温罩采购问答','Preguntas sobre fundas para palés')[lang]:lang==='en'?'Buyer questions':t('A useful answer.','一个实用解答。')}</h2></div><FAQ lang={lang} items={[{q:bag.question,a:bag.answer},productEnquiryFAQ(bag.slug)||faq[2],commercialFAQ(bag.slug)||faq[3]]}/></section><section className="detail-section"><SectionTitle eyebrow={t('ALSO EXPLORE','相关产品')} title={lang==='en'?'Related products':t('Complete your packaging system.','完善您的包装方案。')}/><div className="product-grid related-grid">{bags.filter(b=>b.slug!==bag.slug).sort((a,b)=>relatedScore(b,bag)-relatedScore(a,bag)).slice(0,3).map(b=><BagCard key={b.slug} bag={b} lang={lang} index={bags.indexOf(b)}/>)}</div></section></section><CTA lang={lang} quoteSlug={bag.slug}/></>}
function Customization({lang}:Props){const t=(en:string,zh:string)=>l(lang,en,zh);return <><section className="container page-section"><Breadcrumbs lang={lang} items={[{text:t('Customization','定制服务')}]}/><div className="page-intro"><span className="eyebrow">{t('MADE FOR YOUR SPECIFICATION','按您的规格，认真制造')}</span><h1>{tx('Custom Insulated Bags: From Sample to Bulk Order','保温袋定制：从打样到批量采购','Bolsas térmicas a medida: de muestra a producción')[lang]}</h1><p className="lead">{t('Size, materials, insulation, print and finish. Bring the details together before production starts.','将尺寸、面料、保温结构、印刷与工艺逐一明确，再开始生产。')}</p></div><h2>{tx('Sampling and manufacturing workflow','打样与生产流程','Proceso de muestras y fabricación')[lang]}</h2><Process lang={lang}/><CustomizationOrderOptions lang={lang}/><div className="factory-evidence-strip">{[['longgang-machinery',tx('Manufacturing equipment · Longgang','龙港新厂 · 生产设备','Equipos de fabricación · Longgang')],['longgang-quality',tx('Production operation · Longgang','龙港新厂 · 生产操作','Operación de producción · Longgang')],['taizhou-storage',tx('Goods storage · Taizhou','台州工厂 · 货物存放','Almacenamiento · Taizhou')]].map(([file,label])=><figure key={file as string}><img src={`${import.meta.env.BASE_URL}images/factory/2026/${file}.webp`} alt={(label as Record<Lang,string>)[lang]} {...responsiveImage(`images/factory/2026/${file}.webp`,'(max-width:650px) calc(100vw - 36px), (max-width:1150px) 34vw, 451px')} loading="lazy"/><figcaption>{(label as Record<Lang,string>)[lang]}</figcaption></figure>)}</div><div className="custom-split detail-section"><img className="factory-photo" src={`${import.meta.env.BASE_URL}images/factory/2026/customization-insulation-processing.webp`} alt={tx('Foil insulation material on processing rollers','铝箔保温材料与加工辊轴实拍','Material aislante de aluminio en rodillos de procesamiento')[lang]} width="1800" height="1350" {...responsiveImage('images/factory/2026/customization-insulation-processing.webp','(max-width:640px) calc(100vw - 36px), (max-width:960px) 40vw, 38vw')} loading="lazy"/><div><span className="eyebrow">{t('THE DETAILS MAKE THE DIFFERENCE','细节决定最终呈现')}</span><h2>{t('Make every layer work.','让每一层，都各尽其用。')}</h2><p>{t('An insulated bag works as a complete structure. Define the outer layer, insulation, lining, seams and closure together. Use sample approval to align the specification before ordering.','保温袋以完整结构发挥作用。外层、隔热层、内衬、接缝和封口需要一起确认，通过样品核对，在下单前统一标准。')}</p><ul className="check-list">{[t('Dimensions based on your actual contents','按真实内装物确定尺寸'),t('Material composition and thickness','确认材质成分与厚度'),t('Artwork, print area and colour references','核对图稿、印刷区域和颜色'),t('Handles, closures and reinforcement','确认提手、封口与加固'),t('Packing, testing and delivery requirements','明确包装、测试与交货要求')].map(text=><li key={text}><Check size={17}/>{text}</li>)}</ul><a className="text-link" href={href('/guides/custom-bag-order-checklist/',lang)}>{t('Read the order checklist','查看采购需求清单')}<ArrowUpRight size={17}/></a></div></div></section><Workshop lang={lang} mode="order"/><CTA lang={lang}/></>}
function Applications({lang}:Props){const t=(en:string,zh:string)=>l(lang,en,zh);const apps=[{id:'delivery',title:t('Food delivery & takeaway','餐饮配送与外卖'),body:t('Start with your container dimensions, packing speed, delivery route and opening frequency. Compare zipper, hook-and-loop and foil formats around the way your team packs orders.','从餐盒尺寸、打包效率、配送路线和开启频率出发，结合团队作业方式比较拉链、魔术贴和铝箔袋型。'),checks:t('Container fit · Closure · Handles · Branding','餐盒匹配 · 封口 · 提手 · 品牌印刷')},{id:'shopping',title:t('Grocery & retail','商超与零售'),body:t('Coordinate branded carry bags with the size and handling needs of the products you sell. For temperature-sensitive goods, specify an appropriate insulation and coolant arrangement separately.','将品牌手提袋与实际商品尺寸、携带需求相匹配。温度敏感商品需要单独确认合适的隔热与冰源配置。'),checks:t('Load requirements · Dimensions · Print area · Packing','装载要求 · 尺寸 · 印刷区域 · 包装')},{id:'cold-chain',title:t('Fresh food & cold-chain packing','生鲜与冷链包装'),body:t('Consider the insulated bag, ice packs and outer packaging as one pack-out. Define the target temperature range and transit conditions, then validate performance before scale-up.','将保温袋、冰袋与外包装作为整套方案。明确目标温度范围和运输条件，在批量使用前验证性能。'),checks:t('Transit profile · EPE structure · Coolant · Test conditions','运输条件 · EPE 结构 · 冰源 · 测试条件')}];return <><section className="container page-section"><Breadcrumbs lang={lang} items={[{text:t('Applications','应用场景')}]}/><div className="page-intro"><span className="eyebrow">{t('BUILT AROUND THE JOURNEY','围绕产品的每一程')}</span><h1>{tx('Insulated Packaging for Food Delivery & Cold Chains','餐饮配送与冷链保温包装方案','Embalaje térmico para reparto y cadena de frío')[lang]}</h1><p className="lead">{t('Define the application first. Choose the packaging around real handling and delivery conditions.','先明确应用场景，再围绕真实搬运与交付条件选择包装。')}</p></div>{apps.map((a,i)=><section className="application-row" key={a.id}><div className="application-mark"><span>0{i+1}</span>{i===0?<PackageCheck size={48} strokeWidth={1}/>:i===1?<Layers3 size={48} strokeWidth={1}/>:<Snowflake size={48} strokeWidth={1}/>}</div><div><img className="application-photo" src={`${import.meta.env.BASE_URL}images/products/packy/${i===0?'delivery-application':i===1?'bakery-application':'cold-chain-range'}.webp`} alt={a.title} {...responsiveImage(`images/products/packy/${i===0?'delivery-application':i===1?'bakery-application':'cold-chain-range'}.webp`,'(max-width:650px) calc(100vw - 36px), (max-width:1150px) 75vw, 1000px')} loading="lazy"/><h2>{a.title}</h2><p>{a.body}</p><p className="small uppercase">{a.checks}</p><div className="related-links">{bags.filter(b=>a.id==='shopping'?b.uses?.includes('supermarket'):b.group===a.id).map(b=><a key={b.slug} href={href(`/products/${b.slug}/`,lang)}>{b.short[lang]}<ArrowUpRight size={16}/></a>)}</div></div></section>)}</section><CTA lang={lang}/></>}

export default function App({path='/'}:{path?:string}){
 const {lang,page}=resolveRoute(path)
 const [enquiryBag,setEnquiryBag]=useState('')
 useEffect(()=>{if(page.type!=='contact')return;const selected=new URLSearchParams(window.location.search).get('bag');setEnquiryBag(selected&&bags.some(item=>item.slug===selected)?selected:'')},[page.type])
 useEffect(()=>{if(lang!=="en"||page.type!=="bag")document.title=page.title[lang];document.documentElement.lang=locales[lang].tag},[lang,page.title])
 let content:React.ReactNode
 switch(page.type){
  case'home':content=<Home lang={lang}/>;break
  case'collection':content=<CollectionPage collection={collections.find(c=>c.slug===page.slug)!} lang={lang}/>;break
  case'catalog':content=<Catalog lang={lang}/>;break
  case'bag':content=<ProductPage lang={lang} bag={bags.find(b=>b.slug===page.slug)!}/>;break
  case'about':content=<Factory lang={lang}/>;break
  case'quality':content=<Quality lang={lang}/>;break
  case'custom':content=<Customization lang={lang}/>;break
  case'buyingQuestions':content=<BuyerQuestions basePath={base}/>;break
  case'guides':case'guideArchive':content=<GuidesArchive lang={lang} page={page.pageNumber}/>;break
  case'guide':content=page.slug==='bag-material-comparison'?<ExpandedComparisonGuide lang={lang}/>:page.slug==='ice-pack-selection'?<ExpandedIceGuide lang={lang}/>:page.slug==='custom-bag-order-checklist'?<ExpandedOrderGuide lang={lang}/>:<ExpandedGuide lang={lang}/>;break
  case'industryArchive':content=<IndustryArchive lang={lang} page={page.pageNumber}/>;break
  case'editorialArticle':content=<EditorialArticlePage lang={lang} slug={page.slug!}/>;break
  case'applications':content=<Applications lang={lang}/>;break
  case'contact':content=<section className="container page-section"><Breadcrumbs lang={lang} items={[{text:l(lang,'Enquiry','询价')}]}/>{lang==='zh' && <DomesticPurchase/>}<Enquiry lang={lang} bag={enquiryBag} onBagChange={setEnquiryBag}/></section>;break
  case'privacy':content=<Privacy lang={lang}/>;break
  default:content=<section className="container not-found"><span className="eyebrow">404</span><h1>{l(lang,'This page has moved out of the bag.','这个页面暂时找不到了。')}</h1><a className="button primary" href={href('/',lang)}>{l(lang,'Back to home','返回首页')}<ArrowRight size={18}/></a></section>
 }
 return <><a className="skip-link" href="#main">{l(lang,'Skip to content','跳转到正文')}</a><Header lang={lang} quoteSlug={page.type==='bag'?page.slug:undefined} path={page.type==='404'?'/':page.path} enquiryBag={enquiryBag}/><main id="main"><Suspense fallback={null}>{content}</Suspense>{lang==='en' && ['/guides/','/guides/insulated-bag-materials/','/guides/custom-bag-order-checklist/'].includes(page.path) && <section className="container page-section"><p><a className="text-link" href={href('/buying-questions/',lang)}>Insulated Bag and Cold-Chain Packaging Buying Questions</a></p></section>}<BuyerNote path={page.path} lang={lang}/></main><Footer lang={lang} quoteSlug={page.type==='bag'?page.slug:undefined}/><BackToTop lang={lang} product={page.type==='contact'?bags.find(b=>b.slug===enquiryBag):page.type==='bag'?bags.find(b=>b.slug===page.slug):undefined} pageUrl={`${brand.site}${href(page.type==='404'?'/':page.path,lang)}`}/><AnalyticsConsent lang={lang} showSettings={page.type==='privacy'}/></>
}

export function DomesticPurchase() {
  return <aside className="domestic-purchase" aria-label="国内采购">
    <div><strong>中国大陆地区采购</strong><p>国内采购保温袋、无纺布袋或冰袋，请联系温州远恩工艺品有限公司国内业务团队。询价时请注明尺寸、数量、印刷要求和收货城市。</p></div>
    <a href={brand.domesticSite + 'contact/'}>前往国内官网咨询 <span aria-hidden="true">→</span></a>
  </aside>
}

function BuyerNote({path,lang}:{path:string;lang:'zh'|'en'|'es'}) {
  const copy=buyerCopy[(lang==='en'?'':'/'+lang)+path]
  if (!copy) return null
  const [,question,answer]=copy
  if (!question) return null
  const zh=lang==='zh', es=lang==='es'
  const next=path==='/customization/'?'/products/':'/customization/'
  return <aside className="container buyer-note" aria-labelledby="buyer-note-title">
    <div><h2 id="buyer-note-title">{question}</h2><p>{answer}</p></div>
    <div className="buyer-links">
      <a href={href(next,lang)}>{zh?(next==='/products/'?'查看产品规格':'了解印刷与打样'):es?'Ver opciones de personalización':'Explore custom printing'}</a>
      {zh && <a href="https://www.yuanenbag.cn/">{'温州远恩工艺品有限公司 · 国内采购 →'}</a>}
    </div>
  </aside>
}
