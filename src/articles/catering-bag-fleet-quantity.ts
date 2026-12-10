import type { EditorialArticle } from '../editorial'
const article: EditorialArticle = {
  "kind": "guide",
  "slug": "catering-bag-fleet-quantity",
  "publishedAt": "2026-12-10",
  "title": {
    "en": "How many catering delivery bags does a shift need?",
    "zh": "一个班次需要采购多少餐盘配送袋？",
    "es": "¿Cuántas bolsas de catering necesita un turno?"
  },
  "description": {
    "en": "Calculate catering bag quantities from overlapping loading, delivery and return-to-service periods. Use sample observations to compare extra stock with a revised workflow.",
    "zh": "按装载、配送和回收后重新放行的重叠时段核算餐盘配送袋数量，用样品记录判断应加购还是先调整周转流程。",
    "es": "Calcule las bolsas de catering por los periodos superpuestos de carga, reparto y puesta de nuevo en servicio. Compare compras adicionales y cambios de proceso."
  },
  "intro": {
    "en": "Count the bags committed at the same time, from preparation for an order until they are released for another one. Daily order totals and driver headcount miss bags awaiting return, cleaning, drying or review. Calculate each approved bag format separately; a spare carrier only helps if it can carry that order under the agreed conditions.",
    "zh": "从订单开始占用袋体，到该袋获准再次使用，统计同一时刻被占用的袋数。每日订单量或司机人数会漏掉待回收、清洁、干燥或复核的袋子。各个已确认袋型分别计算；备用袋只有符合该订单约定的装载条件，才真正可用。",
    "es": "Cuente las bolsas ocupadas simultáneamente desde la preparación de un pedido hasta su autorización para otro uso. Los pedidos diarios y el número de conductores omiten bolsas pendientes de devolución, limpieza, secado o revisión. Calcule cada formato aprobado por separado: una bolsa de reserva solo sirve si admite ese pedido en las condiciones acordadas."
  },
  "sections": [
    {
      "heading": {
        "en": "Fix the load before counting bags",
        "zh": "先确定每单装载，再计算袋数",
        "es": "Defina la carga antes de contar bolsas"
      },
      "paragraphs": [
        {
          "en": "With a sample, load the actual covered trays, close the bag and rehearse the agreed carrying and unloading steps. Record the sample revision and how many bags each accepted order arrangement needs. YUANEN’s navy catering proposal has a front panel that opens downward and short side handles. It does not establish a standard pan count, carrying load or reusable life. Its nonwoven exterior and foil lining do not establish a cleaning method either.",
          "zh": "用样品装入实际带盖餐盘，闭合袋体，演练约定的提携和卸载步骤，记录样品版号及每种已接受订单排列需要几只袋。远恩海军蓝餐盘包方案采用向下展开的前幅与两侧短提手，不设通用餐盘数量、承重或周转寿命；无纺布外层与铝箔内衬也不能直接确定清洁方法。",
          "es": "Cargue la muestra con las bandejas reales tapadas, ciérrela y ensaye el transporte y la descarga acordados. Registre la revisión y las bolsas necesarias para cada disposición aceptada. La propuesta azul marino de YUANEN tiene panel frontal abatible y asas laterales cortas. No establece un número universal de bandejas, una carga admisible ni una vida de reutilización. El exterior no tejido y el forro de aluminio tampoco determinan el método de limpieza."
        },
        {
          "en": "Before timing a reuse cycle, obtain care instructions for the chosen construction and have the responsible operator define release checks. If reuse suitability is still unconfirmed, use the timetable as a planning assumption only. Do not book a second dispatch against an unverified turnaround.",
          "zh": "计时前，取得所选结构的护理说明，并由运营责任人明确重新放行的检查条件。若重复使用适用性仍未确认，时间表只能作为规划假设，不能凭未经验证的周转时间安排第二次出车。",
          "es": "Antes de cronometrar un ciclo, obtenga las instrucciones de cuidado de esa construcción y los criterios de liberación del responsable operativo. Si la reutilización sigue sin confirmar, el horario será solo una hipótesis de planificación. No asigne otro reparto basándose en un retorno al servicio sin verificar."
        }
      ]
    },
    {
      "heading": {
        "en": "Measure allocation to release",
        "zh": "记录开始占用至重新放行",
        "es": "Mida desde la asignación hasta la liberación"
      },
      "paragraphs": [
        {
          "en": "Start the interval when a bag is set aside for preparation, even if the vehicle leaves later. End it only when the bag is back at the required dispatch location and the agreed checks permit reuse. Record return, care completion and release separately. A returned bag is still occupied while it waits for the next step; an open or closed appearance cannot establish its status.",
          "zh": "袋子被留作备单时即开始计入占用，即使车辆晚些才出发。只有袋体回到所需发货地点，且通过约定的复用检查，才结束占用。分别记录回收、护理完成和重新放行时间。袋子回来后若仍在等待下一步骤，依然占用；开着或闭着的外观不能证明状态。",
          "es": "El intervalo empieza al reservar la bolsa para preparar el pedido, aunque el vehículo salga después. Termina cuando vuelve al punto de expedición necesario y supera los controles acordados. Anote por separado devolución, fin de cuidados y liberación. Una bolsa devuelta sigue ocupada mientras espera el siguiente paso; su aspecto abierto o cerrado no demuestra el estado."
        },
        {
          "en": "Observe a representative busy shift with the same sample revision, approved load and care procedure. Include the actual waiting queue and drying location. Keep a missing release time marked unknown and unavailable in that scenario. If several bags return or pass inspection at different times, give them separate entries instead of releasing the whole batch at the first arrival.",
          "zh": "选择有代表性的繁忙班次，在同一样品版号、确认装载及护理方法下观察，包含实际排队和干燥位置。没有放行时间的袋子标为未知，在该情景中仍不可用。若数只袋子的返回或通过检查时间不同，应拆开记录，不能以第一只到达的时间放行整组。",
          "es": "Observe un turno ocupado representativo con la misma revisión, carga aprobada y procedimiento. Incluya la espera real y el lugar de secado. Una liberación sin hora queda desconocida y no disponible en ese escenario. Si las bolsas vuelven o pasan inspección a distintas horas, separe las entradas; no libere todo el lote cuando llega la primera."
        }
      ],
      "bullets": [
        {
          "en": "Record: date/site ____; bag or group ID ____; format/sample revision ____; order arrangement ____; bag count ____.",
          "zh": "记录：日期／地点____；袋体或组别编号____；袋型／样品版号____；订单排列____；袋数____。",
          "es": "Registro: fecha/sede ____; ID de bolsa o grupo ____; formato/revisión ____; disposición del pedido ____; cantidad ____."
        },
        {
          "en": "Times: allocated ____; dispatched ____; returned ____; care completed ____; released ____; release decision/reference ____; exception ____.",
          "zh": "时间：开始占用____；出车____；返回____；护理完成____；放行____；放行结论／依据____；异常____。",
          "es": "Horas: asignación ____; salida ____; devolución ____; fin de cuidados ____; liberación ____; decisión/referencia ____; incidencia ____."
        }
      ]
    },
    {
      "heading": {
        "en": "Find the largest overlap",
        "zh": "找出最大的时段重叠",
        "es": "Busque la mayor superposición"
      },
      "paragraphs": [
        {
          "en": "Sort allocations and releases by time. Add the bags at each allocation and subtract them only at confirmed release. The largest running count is the base fleet required for that schedule. Include bags already occupied at the start. Do not add cleaning or drying stock again if those same bags are already inside an open interval. A release at the same recorded minute as a new allocation counts first only if handover before loading is actually feasible.",
          "zh": "按时间排列占用和放行事件：每次占用加上袋数，确认放行后再扣除。累计数的最大值就是该排程的基础需求。班次开始前已占用的袋子也要计入。同一只袋若仍处在未结束的占用区间，不再另加一遍清洁或干燥库存。放行与新占用记在同一分钟时，只有实际能先交回再装载，才能先扣后加。",
          "es": "Ordene asignaciones y liberaciones por hora. Sume al asignar y reste solo al liberar de forma confirmada. El máximo acumulado es la flota base para ese horario. Incluya las bolsas ocupadas al inicio. No añada otra vez las que se limpian o secan si ya pertenecen a un intervalo abierto. Si liberación y asignación coinciden en el minuto registrado, reste primero solo cuando sea factible entregar antes de cargar."
        },
        {
          "en": "Hypothetical example, not a customer record or a drying-time claim: all three groups below use the same qualified format. Between 12:30 and 13:00, 4 + 3 + 2 = 9 bags overlap. Six existing suitable bags would leave a base shortfall of three, before any separately justified disruption provision. The table describes occupancy, not food holding time.",
          "zh": "假设示例，并非客户记录或干燥时间承诺：下表三组采用同一已确认袋型。12:30至13:00期间，4＋3＋2＝9只袋同时占用。若已有六只适用袋，基础缺口为三只，尚未计入另有依据的异常预备量。表中是袋体占用时间，不是食品可存放时长。",
          "es": "Ejemplo hipotético, no registro de cliente ni promesa de secado: los tres grupos usan el mismo formato validado. Entre 12:30 y 13:00 coinciden 4 + 3 + 2 = 9 bolsas. Con seis bolsas existentes aptas, faltarían tres para la base, antes de una previsión de incidencias justificada por separado. El horario indica ocupación, no tiempo de conservación de alimentos."
        }
      ],
      "table": {
        "caption": {
          "en": "Hypothetical occupancy intervals",
          "zh": "假设的袋体占用区间",
          "es": "Intervalos de ocupación hipotéticos"
        },
        "columns": [
          {
            "en": "Group",
            "zh": "组别",
            "es": "Grupo"
          },
          {
            "en": "Bags",
            "zh": "袋数",
            "es": "Bolsas"
          },
          {
            "en": "Allocated",
            "zh": "开始占用",
            "es": "Asignación"
          },
          {
            "en": "Released",
            "zh": "重新放行",
            "es": "Liberación"
          }
        ],
        "rows": [
          [
            {
              "en": "A",
              "zh": "A",
              "es": "A"
            },
            {
              "en": "4",
              "zh": "4",
              "es": "4"
            },
            {
              "en": "10:00",
              "zh": "10:00",
              "es": "10:00"
            },
            {
              "en": "13:00",
              "zh": "13:00",
              "es": "13:00"
            }
          ],
          [
            {
              "en": "B",
              "zh": "B",
              "es": "B"
            },
            {
              "en": "3",
              "zh": "3",
              "es": "3"
            },
            {
              "en": "11:30",
              "zh": "11:30",
              "es": "11:30"
            },
            {
              "en": "14:00",
              "zh": "14:00",
              "es": "14:00"
            }
          ],
          [
            {
              "en": "C",
              "zh": "C",
              "es": "C"
            },
            {
              "en": "2",
              "zh": "2",
              "es": "2"
            },
            {
              "en": "12:30",
              "zh": "12:30",
              "es": "12:30"
            },
            {
              "en": "15:00",
              "zh": "15:00",
              "es": "15:00"
            }
          ]
        ]
      }
    },
    {
      "heading": {
        "en": "Decide whether to buy more or change the workflow",
        "zh": "判断应加购还是调整流程",
        "es": "Decida entre comprar más o cambiar el proceso"
      },
      "paragraphs": [
        {
          "en": "Change one assumption at a time. If a separately validated process releases group A at 12:15, the peak in this example falls to seven: A and B overlap before 12:15, then B and C overlap later. This is a sensitivity calculation, not permission to shorten required drying or checks. If the earlier release cannot be demonstrated with the same load and approved care conditions, retain the nine-bag base.",
          "zh": "每次只改变一个假设。如果另一套经过验证的流程能让A组在12:15放行，本例峰值降为七只：12:15前A与B重叠，之后B与C重叠。这只是敏感性计算，不允许压缩必要的干燥或检查。若不能在相同装载及获准护理条件下证明更早放行，仍采用九只的基础需求。",
          "es": "Cambie una hipótesis cada vez. Si otro proceso validado libera A a las 12:15, el máximo baja a siete: A y B coinciden antes de esa hora, y B y C después. Es un cálculo de sensibilidad, no permiso para acortar secado o controles. Si no demuestra la liberación temprana con la misma carga y cuidados aprobados, mantenga la base de nueve."
        },
        {
          "en": "For late returns, carryover holds or damaged bags, replay a named scenario against the whole timetable. Keep the same unit from being counted in two states. Decide the extra stock from the additional overlap you choose to cover, rather than adding a universal percentage. If no operating history exists, label the allowance provisional and revise it after the pilot; do not describe it as a measured loss rate.",
          "zh": "对晚归、跨班待处理或损坏袋，给情景命名后重新套入完整时间表，避免同一袋被计入两种状态。根据希望覆盖的额外重叠决定预备量，不直接套用通用百分比。没有运营记录时，注明预备量是暂定值，试运行后再修订，不把它写成已测得的遗失率。",
          "es": "Para retrasos, retenciones entre turnos o daños, aplique un escenario identificado a todo el horario. Evite contar la misma bolsa en dos estados. Base la reserva en la superposición adicional que decida cubrir, no en un porcentaje universal. Sin historial operativo, marque la reserva como provisional y revísela tras el piloto; no la presente como una tasa de pérdida medida."
        }
      ],
      "table": {
        "caption": {
          "en": "What changes the purchasing decision",
          "zh": "哪些结果改变采购决定",
          "es": "Qué resultados cambian la compra"
        },
        "columns": [
          {
            "en": "Observed constraint",
            "zh": "观察到的限制",
            "es": "Limitación observada"
          },
          {
            "en": "Next action",
            "zh": "下一步",
            "es": "Acción siguiente"
          }
        ],
        "rows": [
          [
            {
              "en": "Many units are back but waiting for an available care station.",
              "zh": "多只袋已返回，却在等待护理工位。",
              "es": "Muchas bolsas han vuelto, pero esperan un puesto de cuidado."
            },
            {
              "en": "Check staffing and station scheduling; repeat the timing with the same approved procedure before reducing the order quantity.",
              "zh": "检查人员与工位排程；用相同获准方法复测时间，再考虑减少订购量。",
              "es": "Revise personal y horarios del puesto; repita la medición con el mismo método aprobado antes de reducir la compra."
            }
          ],
          [
            {
              "en": "The required care process itself prevents reuse before the next dispatch.",
              "zh": "必要护理过程使袋子无法赶上下一次出车。",
              "es": "Los cuidados necesarios impiden reutilizar antes de la siguiente salida."
            },
            {
              "en": "Provide enough qualified bags or compare another sample construction with its own validated care process. Do not bypass release checks.",
              "zh": "配足适用袋，或比较另一种样品结构及其经验证的护理流程；不能跳过放行检查。",
              "es": "Disponga de bolsas aptas suficientes o compare otra construcción y sus cuidados validados. No omita controles de liberación."
            }
          ],
          [
            {
              "en": "Spare bags exist, but their tray layout is unsuitable.",
              "zh": "有备用袋，但餐盘排列不适配。",
              "es": "Hay reservas, pero no admiten la disposición de bandejas."
            },
            {
              "en": "Recalculate by format and request the missing version; a larger aggregate count cannot cure that mismatch.",
              "zh": "按袋型重新核算，询购缺少的版本；总袋数增加不能解决这种错配。",
              "es": "Recalcule por formato y solicite la versión faltante; aumentar el total no resuelve la incompatibilidad."
            }
          ]
        ]
      }
    },
    {
      "heading": {
        "en": "Send a quantity basis with the enquiry",
        "zh": "询价时附上数量依据",
        "es": "Adjunte la base de cantidad a la consulta"
      },
      "paragraphs": [
        {
          "en": "Send the sample revision, accepted tray layouts, site-by-site peak occupancy, existing suitable stock, the disruption scenario and requested quantity by format. Ask YUANEN to quote the same construction, destination and required delivery date, with sample and order terms confirmed in writing. Keep procurement lead time separate from the bag reuse interval. A faster return cycle cannot establish a factory delivery date, and an accepted sample layout cannot establish thermal performance or service life.",
          "zh": "向远恩提供样品版号、已接受的餐盘排列、各地点的峰值占用、现有适用库存、异常情景及分袋型订购数量。请按同一结构、目的地和所需到货日报价，书面确认样品与订单条件。采购交期与袋体周转时间分别记录：回收更快不能证明工厂交期，试装通过也不能证明温控性能或使用寿命。",
          "es": "Envíe la revisión, las disposiciones aceptadas, el máximo ocupado por sede, el stock existente apto, el escenario de incidencias y la cantidad por formato. Pida a YUANEN cotizar la misma construcción, destino y fecha necesaria, confirmando por escrito muestra y pedido. Separe el plazo de suministro del intervalo de reutilización: un retorno más rápido no establece una fecha de fábrica, y el ajuste de la muestra no demuestra rendimiento térmico ni vida útil."
        }
      ]
    }
  ],
  "sources": [
    {
      "title": {
        "en": "YUANEN catering bag proposal and sample scope",
        "zh": "远恩餐盘配送包方案与样品范围",
        "es": "Propuesta de catering y alcance de muestra de YUANEN"
      },
      "url": "https://yuanenbag.com/products/insulated-catering-bags/"
    },
    {
      "title": {
        "en": "Cleaning and drying sample checks",
        "zh": "清洁与干燥样品核对",
        "es": "Controles de limpieza y secado de muestras"
      },
      "url": "https://yuanenbag.com/guides/cleaning-trial-insulated-bag-samples/"
    }
  ],
  "relatedProducts": [
    "insulated-catering-bags"
  ],
  "image": {
    "file": "images/catering-bag-fleet-states.webp",
    "kind": "illustration",
    "alt": {
      "en": "An empty navy front-opening carrier and a closed matching carrier on separate metal tables",
      "zh": "空置前开式海军蓝配送包与同款闭合包，分别放在两张金属台上",
      "es": "Una bolsa azul marino frontal vacía y otra igual cerrada en mesas metálicas separadas"
    },
    "caption": {
      "en": "An open carrier and a closed carrier occupy separate work areas. Their appearance does not establish release for reuse; record the agreed checks and release time.",
      "zh": "开放和闭合的配送包分置于不同工作区。外观不能证明已经获准复用，应记录约定检查与放行时间。",
      "es": "Una bolsa abierta y otra cerrada ocupan zonas distintas. Su aspecto no demuestra autorización para reutilizar: registre controles y hora de liberación."
    }
  }
}
export default article
