// The static renderer writes descriptions to the head. Hydration only needs titles and visible copy.
type BuyerCopy = readonly [title:string, question:string, answer:string, description?:string]
export const buyerCopy:Record<string,BuyerCopy> = {
  "/about/": [
    "Insulated Bag Factory in China | YUANEN Production Lines",
    "How do I compare two factory samples?",
    "Give both factories the same loaded carton dimensions and print file. Compare the usable opening, the seal after filling and the logo position against one signed sample. Record the approved tolerances before ordering.",
    import.meta.env.SSR ? "Explore YUANEN production in Wenzhou and Taizhou. Review lamination, printing and bag making equipment, sample checks and factory audit records." : undefined
  ],
  "/es/": [
    "Bolsas térmicas personalizadas de fábrica en China | YUANEN",
    "¿Qué datos necesita la fábrica para cotizar?",
    "Indique las medidas del envase lleno, la cantidad por diseño y la ciudad de entrega. Si usa varios tamaños de vaso, envíe una foto de cada combinación con su portavasos.",
    import.meta.env.SSR ? "Encargue bolsas térmicas con su logotipo para comida a domicilio, pastelería y bebidas. Conozca la fábrica y los pasos para solicitar una muestra." : undefined
  ],
  "/es/products/": [
    "Bolsas térmicas y acumuladores de frío por uso | YUANEN",
    "¿Bolsa con asas o revestimiento para caja?",
    "Para pedidos que se entregan a mano, compruebe el equilibrio al levantar la bolsa. Para envíos en caja, mida el interior y reserve espacio para los acumuladores de frío antes de elegir el revestimiento.",
    import.meta.env.SSR ? "Compare bolsas para reparto, fundas para cajas y acumuladores de frío. Elija el formato según las medidas del pedido y el trayecto de entrega." : undefined
  ],
  "/guides/ice-pack-selection/": [
    "Water-Fill vs Self-Absorbing Ice Packs for Shipping | YUANEN",
    "Which ice pack is faster to prepare at scale?",
    "Time one batch from filling or soaking through transfer to the freezer. Count how many units fit on each shelf. Compare the two batches in identical cartons on the same route before deciding.",
    import.meta.env.SSR ? "Compare filling steps, freezer space and packing time for two types of ice packs. Plan a trial shipment using your actual carton and delivery route." : undefined
  ],
  "/guides/packaging-film-puncture-report-probe-scope/": [
    "Film Puncture Tests: How to Compare Probe Sizes | YUANEN",
    "Can I choose a film by peak force alone?",
    "Ask each supplier for the method, probe shape, test speed and specimen thickness. If those differ, request a repeat under matching conditions before ranking the films.",
    import.meta.env.SSR ? "Check probe geometry, test speed, film thickness and units before comparing puncture reports from two packaging suppliers." : undefined
  ],
  "/industry-news/amcor-fluidsolids-biocomposite-closures/": [
    "Amcor and FluidSolids Test Fibre Closures | YUANEN",
    "",
    "",
    import.meta.env.SSR ? "What the fibre closure project covers and which fit, sealing and end-of-life questions packaging teams still need to check before a trial." : undefined
  ],
  "/industry-news/amcor-unipak-luma-dairy-packaging/": [
    "Amcor UniPak Luma for Cold-Filled Dairy Pots | YUANEN",
    "",
    "",
    import.meta.env.SSR ? "Review Amcor’s lighter polypropylene pot and the filling, lidding and transport checks to plan before switching dairy packaging." : undefined
  ],
  "/industry-news/cjk-viking-label-packaging-reorders/": [
    "CJK Acquires Viking Label and Packaging | YUANEN",
    "",
    "",
    import.meta.env.SSR ? "What Viking label buyers can confirm about repeat orders, sales contacts, approved artwork and specifications after the CJK acquisition." : undefined
  ],
  "/industry-news/dart-lancaster-molded-fiber-capacity/": [
    "Dart Expands Lancaster Moulded Fibre Capacity | YUANEN",
    "",
    "",
    import.meta.env.SSR ? "Read what Dart announced for Lancaster, Pennsylvania, and which foodservice formats and supply dates buyers should verify with their distributor." : undefined
  ],
  "/industry-news/eu-small-packaging-representative-provisional-deal/": [
    "EU Packaging Representatives: Provisional Deal | YUANEN",
    "",
    "",
    import.meta.env.SSR ? "What the provisional EU deal on small packaging volumes covers and why buyers should review representative costs separately from other EPR costs." : undefined
  ],
  "/industry-news/georgia-pacific-paragould-thermoforming-expansion/": [
    "Georgia-Pacific Plans Arkansas Thermoforming Lines | YUANEN",
    "",
    "",
    import.meta.env.SSR ? "Two new lines are planned for Paragould. See which packaging formats, qualification steps and delivery dates buyers need to confirm." : undefined
  ],
  "/industry-news/henkel-wwf-packaging-circularity-partnership/": [
    "Henkel and WWF Germany on Packaging Recycling | YUANEN",
    "",
    "",
    import.meta.env.SSR ? "Explore the partnership’s focus on collection and sorting, and the evidence needed before making claims about a specific packaging format." : undefined
  ],
  "/industry-news/new-york-target-nonwoven-bag-settlement/": [
    "New York’s Target Carryout Bag Settlement | YUANEN",
    "",
    "",
    import.meta.env.SSR ? "What the New York announcement means for purchasing teams reviewing nonwoven bag specifications, supplier records and repeat orders." : undefined
  ],
  "/industry-news/solidus-futurline-heat-eat-map-trays/": [
    "Solidus Futurline Heat&Eat Fibre MAP Trays | YUANEN",
    "",
    "",
    import.meta.env.SSR ? "Review the announced tray range and questions about sealing film, filling equipment and heating conditions before planning a line trial." : undefined
  ],
  "/industry-news/spain-bonded-cold-storage-packaging-handoff/": [
    "Lineage Murcia Cold Store: Bonded Warehousing | YUANEN",
    "",
    "",
    import.meta.env.SSR ? "See what the Murcia warehouse announcement covers and what to confirm about chilled cargo handoffs, packaging condition and transport records." : undefined
  ],
  "/products/gold-trim-insulated-cake-bags/": [
    "Custom White Cake Bags with Gold Trim | YUANEN",
    "Will the trim affect where my logo sits?",
    "Mark the visible front panel on a loaded sample. Check the gap between the artwork, gold trim and handle attachments with the box inside, then approve a print at actual size.",
    import.meta.env.SSR ? "Compare white insulated bakery bags with gold trim for boxed cakes. Send the cake board size, box height and logo artwork for a custom quote." : undefined
  ],
  "/products/insulated-drum-covers/": [
    "Insulated Drum Covers with Removable Caps | YUANEN",
    "Where should I measure the drum?",
    "Measure across the widest projecting rim and from the base to the highest fitting. Send a side view and a top view so the removable cap can be checked around the closures.",
    import.meta.env.SSR ? "Measure an upright closed-head drum for a custom thermal cover. Check the widest rim, total height and cap clearance before requesting a quote." : undefined
  ],
  "/zh/": [
    "温州保温袋定制厂家｜铝箔袋、无纺布外卖袋与冰袋｜远恩",
    "奶茶店想定制一万只保温袋，单杯和双杯怎么分？",
    "按门店最近一段时间的单杯、双杯订单占比分配数量。单杯量杯盖外径和整杯高度，双杯量装好饮品的杯托长宽。两种规格分别核对印刷数量、样品和交期。",
    import.meta.env.SSR ? "温州远恩工艺品有限公司在浙江温州和台州生产保温包装，两地综合日产能超过 500 万件。查看铝箔袋、无纺布手提袋和冰袋实拍，了解印标、打样与批量采购流程。" : undefined
  ],
  "/zh/about/": [
    "远恩保温袋工厂实拍｜温州与台州的生产设备及工艺",
    "采购验厂时，怎么核对样品和大货？",
    "带上签样和印稿，在车间核对袋底展开宽度、封口位置和印刷颜色。多个门店分批收货时，再按规格核对外箱标识与每箱数量。",
    import.meta.env.SSR ? "远恩在温州和台州的生产面积合计 23,500 平方米，仓储面积为 12,000 平方米。查看铝箔与无纺布生产设备，了解从确认印样到批量制袋的检查要点。" : undefined
  ],
  "/zh/collections/custom-cooler-bags/": [
    "午餐袋、蛋糕袋与商超保温包定制｜远恩",
    "蛋糕和便当能共用一种袋型吗？",
    "先把最大饭盒和最宽的蛋糕底托分别平放入袋，再试合拉链。蛋糕盒需要留出顶部装饰空间，便当还要考虑侧扣、餐具和汤杯的位置。",
    import.meta.env.SSR ? "按饭盒、蛋糕底托和商超周转需求选保温包。比较平底、拉链盖与提手结构，查看选款和印标打样要点。" : undefined
  ],
  "/zh/collections/foil-insulated-packaging/": [
    "铝箔保温袋与保温箱内衬｜按餐盒、纸箱尺寸选型｜远恩",
    "餐盒外卖和整箱冷链分别怎么选？",
    "薄餐盒先试平口自封袋，叠放餐盒要核对折边撑开后的底宽。整箱发货则按纸箱内径选内衬，留出冰袋和顶部折合空间。三种包装应分别试装。",
    import.meta.env.SSR ? "餐盒外卖选自封铝箔袋还是立体折边袋？比较袋底、封口与装箱方式，查看温州远恩工厂样品，按尺寸、数量和印刷要求询价。" : undefined
  ],
  "/zh/collections/ice-packs-for-shipping/": [
    "生鲜冷链冰袋批发与印刷定制｜注水、自吸与冰格｜远恩",
    "生鲜发货选哪种冰袋更省工？",
    "有固定注水工位可先试注水款，集中浸泡备货可比较自吸款。箱内空隙不连贯时，试用分格冰袋贴合货物，再按实际线路记录箱内温度。",
    import.meta.env.SSR ? "比较注水冰袋、自吸冰袋和分格冰袋的备货方式。按冷冻空间、装箱位置和配送路线选规格，了解现货与专版印刷要求。" : undefined
  ],
  "/zh/collections/insulated-takeaway-totes/": [
    "奶茶外卖保温手提袋定制｜无纺布与纸基袋选型｜远恩",
    "双杯奶茶袋要量哪几个位置？",
    "把两杯饮料放到门店实际使用的杯托上，量最宽处、底部长度和带盖总高。提起样袋走几步，检查杯托是否偏移、封条能否贴平。",
    import.meta.env.SSR ? "单杯咖啡、双杯奶茶和餐盒套餐怎样选袋？对比无纺布与纸基手提袋，按杯托尺寸、提手和封口方式确定样品。" : undefined
  ],
  "/zh/guides/bag-material-comparison/": [
    "外卖袋、周转保温包和箱内衬怎么选？三种用途对比｜远恩",
    "怎么公平比较两款保温包装？",
    "使用相同的装载量、起始温度、冰袋配置和路线。记录出发与交付温度，再看提手、袋底和封口是否适合门店的打包动作。",
    import.meta.env.SSR ? "从门店外卖、重复周转和整箱运输三种场景比较材料与结构，了解试装、测温和核对印稿的方法。" : undefined
  ],
  "/zh/products/": [
    "保温袋与冷链包装产品目录｜按袋型、材料和用途选款｜远恩",
    "第一次采购，先看哪一类？",
    "奶茶店从杯托和提手选外卖袋，烘焙店按底托和盒高选平底保温包。生鲜寄递先确定外箱内径，再一起核算内衬、冰袋和货物占用的空间。",
    import.meta.env.SSR ? "按奶茶外卖、餐饮打包、烘焙配送和生鲜运输选款。查看保温袋、冰袋与箱内衬的规格、印刷方式及采购条件。" : undefined
  ],
  "/zh/products/self-seal-non-woven-delivery-bags/": [
    "自封无纺布奶茶外卖袋定制｜现有尺寸加印店标｜远恩",
    "单杯和双杯能用同一份印稿吗？",
    "标志可以沿用，印刷尺寸和位置要按两种袋宽分别确认。将印稿按实际比例放到样袋上，检查提手根部和封条是否挡住店名。",
    import.meta.env.SSR ? "查看自封无纺布保温手提袋的五种常规尺寸、袋色和起订要求，按单杯或双杯杯托试装，比较现有尺寸加印与专版定制。" : undefined
  ],
  "/zh/products/square-zipper-cake-cooler/": [
    "方形拉链蛋糕保温袋定制｜按蛋糕盒和底托选尺寸｜远恩",
    "为什么同样寸数的蛋糕要分别试袋？",
    "加宽底托、透明围边和盒顶提手都会改变外包装尺寸。把最大的成品盒平放入袋，拉好四角，再看盒盖有没有下压。",
    import.meta.env.SSR ? "按蛋糕盒外径、底托宽度和装饰高度核对方形保温袋，查看拉链盖、袋底与提手结构，准备烘焙门店打样资料。" : undefined
  ],
  "/zh/products/water-fill-ice-packs/": [
    "注水冰袋批发与专版印刷｜生鲜冷链现货规格｜远恩",
    "专版印刷能一起改冰袋尺寸吗？",
    "这款按现有规格供应，专版只调整印刷内容。先用选定规格完成注水、冷冻和装箱试验，确认摆放位置后再定版。",
    import.meta.env.SSR ? "注水冰袋现货同规格 100 个起，专版印刷单款 10 万个起。按现有规格选购，了解备货、装箱和印稿确认要求。" : undefined
  ],
  "/": [
    "Custom Insulated Bag Manufacturer in China | YUANEN",
    "Can I order single and double drink carriers together?",
    "Send the loaded dimensions of both cup holders and a quantity for each size. We check handle clearance, seal position and print area separately for each format.",
    import.meta.env.SSR ? "Source foil delivery bags, nonwoven drink carriers and ice packs from YUANEN. Review factory photos, compare materials and request a printed sample." : undefined
  ],
  "/products/": [
    "Custom Insulated Bags and Cold Chain Packaging | YUANEN",
    "What should I send for a packaging quote?",
    "For a carry bag, measure the loaded tray including the lid. For a liner, send the inside dimensions of the shipping carton. Include quantities per design and the destination.",
    import.meta.env.SSR ? "Compare insulated food delivery bags, thermal box liners and ice packs by application. Check available sizes and printing options before you request a quote." : undefined
  ],
  "/zh/customization/": [
    "保温袋印刷定制流程｜尺寸、印稿、打样与交期｜远恩",
    "门店换新标志，怎样避免旧款和新款混发？",
    "给每个尺寸的新版印稿标明日期，确认旧版库存的使用安排。大货按款式、版本和收货门店分别列明装箱要求。",
    import.meta.env.SSR ? "从外卖保温袋选型到批量生产，了解现有规格加印与专版定制的差别，按款式准备印刷文件、数量和收货计划。" : undefined
  ],
}
