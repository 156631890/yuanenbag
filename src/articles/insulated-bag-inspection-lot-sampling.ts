import type { EditorialArticle } from "../editorial"

const article: EditorialArticle = {
  "kind": "guide",
  "slug": "insulated-bag-inspection-lot-sampling",
  "publishedAt": "2026-12-11",
  "title": {
    "en": "Define the inspection lot before sampling a mixed insulated-bag order",
    "zh": "混合保温袋订单，先划分验收批再抽样",
    "es": "Defina el lote de inspección antes de muestrear un pedido mixto de bolsas térmicas"
  },
  "description": {
    "en": "Map bag revisions to cartons, agree which units form each inspection lot and make selected units accessible before applying an agreed acceptance sampling plan.",
    "zh": "先把袋款版本与外箱对应，约定哪些货组成一个验收批，并确保被抽中的单位可取到，再执行约定的抽样方案。",
    "es": "Relacione revisiones y cajas, acuerde qué unidades forman cada lote y asegure el acceso a las unidades seleccionadas antes de aplicar el plan de muestreo."
  },
  "intro": {
    "en": "Do not start a mixed insulated-bag inspection by asking only how many bags to pull out. First define the population that an acceptance decision will cover. One purchase order, one shipment and one inspection lot need not be the same thing. A convenient handful from an open carton cannot stand in for an agreed random sample of a defined lot.",
    "zh": "混合保温袋订单验货，不要一开始只问抽几只。先确定一次接收或拒收决定覆盖哪些货。一张订单、一次发货与一个验收批，不一定是同一范围。从打开的箱子里顺手拿几只，不能代替针对明确批次、按约定随机选出的样品。",
    "es": "No empiece preguntando únicamente cuántas bolsas sacar. Defina primero la población cubierta por la decisión de aceptación. Un pedido, un envío y un lote de inspección no tienen por qué coincidir. Un puñado accesible de una caja abierta no sustituye una muestra aleatoria acordada de un lote definido."
  },
  "sections": [
    {
      "heading": {
        "en": "Make a carton-to-revision map",
        "zh": "先建立外箱与版本对照",
        "es": "Relacione cajas y revisiones"
      },
      "paragraphs": [
        {
          "en": "For YUANEN’s self-adhesive foil bags, match each proposed lot to the ordered size, layer specification, closure revision and approved sample reference. The published flat pouch and release-lined flap identify the product family; they do not prove that every carton contains the same specification. Request the packing list, carton identifiers and quantity by revision before inspection.",
          "zh": "以远恩自粘铝箔袋为例，把拟定验收批对应到订单尺寸、层次规格、封口版本及认可样品编号。已发布的平袋与带离型材料翻盖说明产品类别，不能证明每箱规格一致。验货前索取装箱单、外箱标识及各版本数量。",
          "es": "Para las bolsas autoadhesivas de aluminio YUANEN, relacione cada lote propuesto con tamaño, capas, revisión del cierre y muestra aprobada. El sobre plano y la solapa protegida identifican la familia, no prueban que todas las cajas tengan la misma especificación. Solicite lista de embalaje, identificadores y cantidades por revisión."
        },
        {
          "en": "Use the map to expose differences before choosing a sample size. Separate entries for different sizes, material or adhesive revisions, and production batches where these are known. Have the responsible quality team and supplier agree whether those entries can share a lot and why. If the relationship is unknown, keep it unresolved; do not merge it merely to obtain a smaller inspection workload.",
          "zh": "先用对照表找出差异，再定抽样数量。已知的不同尺寸、材料或胶粘版本、生产批次应分别列项，由负责质量的团队与供应商约定能否合批及理由。关系不明就保留待核，不要仅为减少验货工作量而合并。",
          "es": "Use el mapa para detectar diferencias antes de elegir el tamaño de muestra. Separe tamaños, revisiones de material o adhesivo y lotes de producción conocidos. El equipo de calidad y el proveedor deben acordar si pueden agruparse y justificarlo. Si se desconoce su relación, manténgala pendiente; no agrupe solo para reducir trabajo."
        }
      ],
      "table": {
        "caption": {
          "en": "Lot map to complete before selection",
          "zh": "选样前填写的批次对照表",
          "es": "Mapa previo a la selección"
        },
        "columns": [
          {
            "en": "Proposed lot",
            "zh": "拟定验收批",
            "es": "Lote propuesto"
          },
          {
            "en": "Specification / revision",
            "zh": "规格／版本",
            "es": "Especificación / revisión"
          },
          {
            "en": "Cartons and units",
            "zh": "外箱与单位",
            "es": "Cajas y unidades"
          },
          {
            "en": "Grouping decision",
            "zh": "分批决定",
            "es": "Decisión de agrupación"
          }
        ],
        "rows": [
          [
            {
              "en": "____",
              "zh": "____",
              "es": "____"
            },
            {
              "en": "Size ____; layers ____; closure ____",
              "zh": "尺寸____；层次____；封口____",
              "es": "Tamaño ____; capas ____; cierre ____"
            },
            {
              "en": "Carton IDs ____; units per carton ____; total ____",
              "zh": "箱号____；每箱数量____；合计____",
              "es": "Cajas ____; unidades por caja ____; total ____"
            },
            {
              "en": "Separate / combined / unresolved; reason ____",
              "zh": "分开／合并／待核；理由____",
              "es": "Separado / combinado / pendiente; motivo ____"
            }
          ]
        ]
      }
    },
    {
      "heading": {
        "en": "Separate sample approval from lot acceptance",
        "zh": "认可样品与交货批验收分开",
        "es": "Separe la aprobación de muestra y la aceptación del lote"
      },
      "paragraphs": [
        {
          "en": "A supplier-prepared approval sample answers whether that specimen matches the proposed design. Lot acceptance uses observations from units selected from the identified delivery population. Keep the approval sample as a comparison reference, but do not count it as a randomly selected delivery unit.",
          "zh": "供应商准备的认可样品，回答的是该实物是否符合拟定设计。交货批验收则依据从明确的交货范围中选出的单位。认可样品可以作为比较基准，但不能算作从交货批随机抽中的一只。",
          "es": "Una muestra preparada para aprobación permite evaluar ese ejemplar frente al diseño. La aceptación del lote usa unidades seleccionadas de la entrega identificada. Conserve la muestra aprobada como referencia, pero no la cuente como unidad aleatoria de la entrega."
        },
        {
          "en": "NIST describes acceptance sampling as a sampling scheme plus decision rules, with several possible plan types. Ask the quality team to agree the applicable plan, inspection characteristics, defect definitions, sample size and acceptance/rejection rules before results are known. This guide supplies no universal percentage, AQL value or sample count. AQL is not a promise that every accepted lot contains no more than that percentage of defects.",
          "zh": "NIST 将接收抽样描述为抽样方式与判定规则的组合，并区分多种方案。结果出来前，由质量团队约定适用方案、检查项目、缺陷定义、样本量及接收／拒收规则。本指南不提供通用抽样比例、AQL 值或抽样只数。AQL 不是每个获接收批次的不良率上限保证。",
          "es": "NIST describe el muestreo de aceptación como un esquema acompañado de reglas de decisión y distingue varios tipos. Antes de conocer resultados, acuerde con calidad el plan, características, defectos, tamaño y reglas de aceptación/rechazo. Esta guía no fija porcentajes, AQL ni cantidades universales. El AQL no garantiza un máximo de defectos en cada lote aceptado."
        }
      ]
    },
    {
      "heading": {
        "en": "Rehearse access to the selected units",
        "zh": "演练能否取到被选中的单位",
        "es": "Ensaye el acceso a las unidades seleccionadas"
      },
      "paragraphs": [
        {
          "en": "Before inspection day, ask the supplier to demonstrate how a selected carton and a selected position inside it will be retrieved without losing identity. Number or otherwise identify the units through an agreed mapping method. The selection mechanism must match the agreed plan and population. Choosing random carton numbers and then taking only the top bag from every selected carton is not automatically a simple random sample of all bags.",
          "zh": "验货前，请供应商演示如何取出指定箱、指定箱内位置的货品，同时保留身份对应。按约定的映射方法给单位编号或作其他识别。选择机制必须对应约定方案与总体。随机选箱号后只拿每箱最上面一只，并不会自动成为对全部袋子的简单随机抽样。",
          "es": "Antes de inspeccionar, pida demostrar cómo recuperar una caja y una posición interior seleccionadas sin perder identidad. Numere o identifique las unidades mediante un mapa acordado. La selección debe corresponder al plan y población. Elegir cajas al azar y tomar solo la bolsa superior no constituye automáticamente una muestra aleatoria simple de todas las bolsas."
        },
        {
          "en": "Keep a selection log linking lot, carton, unit position and sample identifier. Retrieve the selected unit rather than substituting a nearby easier one. If a carton cannot be opened safely or a selected position cannot be identified, record the exception and resolve access or the selection procedure with the quality team before claiming that the planned sampling was completed.",
          "zh": "选样记录应串联验收批、箱号、箱内位置与样品编号。取出被选中的单位，不用旁边容易拿的一只替换。若无法安全开箱或无法辨认所选位置，记录异常，先与质量团队解决取货或选择程序问题，再判断是否完成了原定抽样。",
          "es": "Registre lote, caja, posición e identificador de muestra. Retire la unidad seleccionada, sin sustituirla por otra más cómoda. Si no puede abrirse una caja con seguridad o identificarse la posición, registre la excepción y resuelva el acceso o procedimiento con calidad antes de declarar completado el muestreo previsto."
        },
        {
          "en": "Hypothetical example: a shipment contains one small mailer revision and one larger revision with a different flap. A convenient open carton contains only the small version. Inspecting that carton alone cannot support a decision about the larger version. The practical response is to identify the larger-version cartons and agree their lot and selection coverage—not to assume that a good-looking small bag qualifies both versions. This is a planning example, not a YUANEN inspection result.",
          "zh": "假设例子：同一票货含小尺寸邮袋，以及翻盖不同的大尺寸版本；方便打开的一箱只有小袋。只验这一箱，不能支持对大袋版本的判定。应找出大袋所在箱，约定其分批与选样覆盖，而不是因为小袋外观看起来好，就认为两个版本都合格。此为规划示例，不是远恩验货结果。",
          "es": "Ejemplo hipotético: un envío incluye un sobre pequeño y otro mayor con solapa distinta. La caja abierta accesible solo contiene el pequeño. Inspeccionarla no permite decidir sobre la versión mayor. Identifique sus cajas y acuerde lote y cobertura de selección, en lugar de aprobar ambas por el buen aspecto del pequeño. Es un ejemplo de planificación, no un resultado de YUANEN."
        }
      ]
    },
    {
      "heading": {
        "en": "A failed inspection changes disposition, not the recorded sample",
        "zh": "验货失败后改处置，不改原样本记录",
        "es": "Un fallo cambia la disposición, no el registro original"
      },
      "paragraphs": [
        {
          "en": "Apply the agreed decision rules to the recorded observations. Additional sampling may be part of a predefined double or sequential plan; it is not permission to keep drawing fresh bags until a passing set appears. Preserve the original findings and disposition. If the supplier sorts or reworks the lot, identify what changed and arrange the agreed reinspection of that identified population.",
          "zh": "按原约定规则处理记录中的观察结果。预先定义的二次或序贯方案可能包含追加抽样，但不等于可以不断换抽新袋，直到出现一组通过的结果。保留原发现与处置。如供应商挑选或返工，应说明实际改了什么，再对明确的货品范围安排约定的复验。",
          "es": "Aplique las reglas acordadas a las observaciones registradas. Un plan doble o secuencial predefinido puede incluir más muestreo; no autoriza a seguir sacando bolsas hasta encontrar un grupo que pase. Conserve hallazgos y disposición originales. Si el proveedor clasifica o retrabaja, identifique los cambios y acuerde la reinspección de esa población."
        },
        {
          "en": "If the problem is mixed revisions or missing carton identity, correct segregation and traceability first. If the identified units show a repeatable construction difference, direct the supplier to that component and revision, then compare the corrected goods against the same agreed requirement. Visual acceptance of the sampled items still does not establish thermal duration, food-contact suitability or whole-order freedom from defects.",
          "zh": "如果问题是混版或箱号身份不明，先纠正分隔和追溯。如果明确身份的单位出现可重复的结构差异，应把问题定位到相应部件和版本，再按相同约定要求比较修正后的货品。抽中货品外观验收通过，仍不能证明保温时长、食品接触适用性或整单零缺陷。",
          "es": "Si hay revisiones mezcladas o cajas sin identificar, corrija primero segregación y trazabilidad. Si las unidades identificadas muestran una diferencia repetible, señale el componente y revisión y compare la corrección con el mismo requisito. La aceptación visual no demuestra duración térmica, aptitud para contacto alimentario ni ausencia total de defectos."
        }
      ]
    },
    {
      "heading": {
        "en": "Put the inspection arrangement into the quotation",
        "zh": "把验货安排写进询价",
        "es": "Incluya la inspección en la consulta"
      },
      "paragraphs": [
        {
          "en": "Send the supplier the lot map and ask who prepares the population list, who selects units, how cartons are made accessible, which approved sample is the reference and how nonconforming lots are handled. Record plan/version ____; selection record ____; inaccessible units ____; observed defects ____; decision ____; correction and reinspection reference ____. If the supplier cannot provide traceable, accessible lots, resolve that arrangement or use another supplier before relying on a sampling quotation.",
          "zh": "向供应商提交批次对照表，明确谁整理总体清单、谁选样、如何提供外箱取货条件、以哪个认可样品为基准，以及不符合批如何处置。记录：方案／版本____；选样记录____；不可取单位____；发现缺陷____；判定____；修改及复验编号____。若供应商无法提供可追溯且可取样的验收批，应先解决安排或更换供应商，不能直接依赖一份写了抽样数量的报价。",
          "es": "Envíe el mapa y acuerde quién prepara la lista, quién selecciona, cómo se accede a las cajas, qué muestra sirve de referencia y cómo se gestionan lotes no conformes. Registre plan/versión ____; selección ____; unidades inaccesibles ____; defectos ____; decisión ____; corrección y reinspección ____. Si el proveedor no ofrece lotes trazables y accesibles, resuelva la organización o cambie de proveedor antes de confiar en una oferta de muestreo."
        }
      ]
    }
  ],
  "relatedProducts": [
    "self-adhesive-foil-bags"
  ],
  "sources": [
    {
      "title": {
        "en": "NIST: lot acceptance sampling plans and decision rules",
        "zh": "NIST：批次接收抽样方案与判定规则",
        "es": "NIST: planes y reglas de muestreo de aceptación"
      },
      "url": "https://www.itl.nist.gov/div898/handbook/pmc/section2/pmc22.htm"
    },
    {
      "title": {
        "en": "NIST: acceptance probability and sampling risk",
        "zh": "NIST：接收概率与抽样风险",
        "es": "NIST: probabilidad de aceptación y riesgo"
      },
      "url": "https://www.itl.nist.gov/div898/handbook/pmc/section2/pmc232.htm"
    },
    {
      "title": {
        "en": "YUANEN self-adhesive foil bags",
        "zh": "远恩自粘铝箔袋",
        "es": "Bolsas autoadhesivas YUANEN"
      },
      "url": "https://yuanenbag.com/products/self-adhesive-foil-bags/"
    },
    {
      "title": {
        "en": "Related: recording delivery-lot construction differences",
        "zh": "相关：交货批结构差异留证",
        "es": "Relacionado: registrar diferencias de construcción"
      },
      "url": "https://yuanenbag.com/guides/insulated-bag-delivery-lot-inspection/"
    }
  ],
  "image": {
    "file": "images/insulated-mailer-lot-sample-identity.webp",
    "kind": "illustration",
    "alt": {
      "en": "Two open cartons hold silver pouches, with one pouch and blank cards placed on the table",
      "zh": "两个敞口纸箱装有银色袋，桌上另放一只袋与空白卡片",
      "es": "Dos cajas abiertas contienen sobres plateados, con un sobre y tarjetas en blanco sobre la mesa"
    },
    "caption": {
      "en": "Keep each selected unit linked to its carton and lot. Visible bag quantities do not define a sample size or show an accepted lot.",
      "zh": "选出单位后仍须对应原箱与验收批；画面数量不是抽样只数，也不表示批次已接收。",
      "es": "Mantenga cada unidad vinculada a caja y lote. Las cantidades visibles no fijan la muestra ni indican aceptación."
    }
  }
}
export default article
