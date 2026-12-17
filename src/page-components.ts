import { lazy } from 'react'
export const Library=lazy(()=>import('./Library'))
export const Configurator=lazy(()=>import('./Configurator'))
export const ProductStudy = lazy(() => import('./ProductStudy'))
export const Cases = lazy(() => import('./Cases'))
export const BuyerQuestions = lazy(() => import('./buyer-questions/buyer-questions'))
export const ExpandedGuide = lazy(() => import('./ExpandedGuide'))

export const CatalogPage = lazy(() => import('./CatalogBrowser'))
export const Enquiry = lazy(() => import('./Enquiry'))
export const ProductSections = lazy(() => import('./ProductSections'))
export const EditorialArticlePage = lazy(() => import('./EditorialArticlePage'))
export const GuidesArchive = lazy(() => import('./EditorialPages').then(module => ({ default: module.GuidesArchive })))
export const IndustryArchive = lazy(() => import('./EditorialPages').then(module => ({ default: module.IndustryArchive })))

export const OrderReference = lazy(() => import('./OrderReference'))
export const CustomizationOrderOptions = lazy(() => import('./CustomizationOrderOptions'))

export const MealPrepDetails = lazy(() => import('./MealPrepDetails'))
export const MailerDetails = lazy(() => import('./MailerDetails'))
export const CateringDetails = lazy(() => import('./CateringDetails'))

export const ReferenceNote = lazy(() => import('./ReferenceNote'))
export const BeverageDetails = lazy(() => import('./BeverageDetails'))

export const IceCreamDetails = lazy(() => import('./IceCreamDetails'))
export const PaperDeliveryDetails = lazy(() => import('./PaperDeliveryDetails'))
export const HomeHero = lazy(() => import('./HomeHero'))
export const CollectionShowcase = lazy(() => import('./CollectionShowcase'))
export const Quality = lazy(() => import('./Quality'))

export const BoxLinerApplications = lazy(() => import('./BoxLinerApplications'))

export const CollectionPage = lazy(() => import('./CollectionPage'))

export const CustomerBrands = lazy(() => import('./CustomerBrands'))

export const InsulationRollSections = lazy(() => import('./InsulationRollSections'))

export const PalletCoverSections = lazy(() => import('./PalletCoverSections'))

export const BubbleRollSections = lazy(() => import('./BubbleRollSections'))

export const CageCoverSections = lazy(() => import('./CageCoverSections'))

export const DrumCoverSections = lazy(() => import('./DrumCoverSections'))
export const DrumCoverPurchaseIntro = lazy(() => import('./DrumCoverSections').then(module => ({ default: module.DrumCoverPurchaseIntro })))
export const DrumCoverConsiderations = lazy(() => import('./DrumCoverSections').then(module => ({ default: module.DrumCoverConsiderations })))
export const IBCCoverSections = lazy(() => import('./IBCCoverSections'))
export const ExpandedOrderGuide = lazy(() => import('./ExpandedOrderGuide'))
export const ExpandedComparisonGuide = lazy(() => import('./ExpandedComparisonGuide'))
export const ExpandedIceGuide = lazy(() => import('./ExpandedIceGuide'))

export const WineBagSections = lazy(() => import('./WineBagSections'))

export const TrolleyBagSections = lazy(() => import('./TrolleyBagSections'))

export const NonwovenPurchaseSummary = lazy(() => import('./NonwovenPurchaseSummary'))

export const ProductPurchaseSummary = lazy(() => import('./ProductPurchaseSummary'))
export const ProductPurchaseDetails = lazy(() => import('./ProductPurchaseDetails'))

export const Privacy = lazy(() => import('./Privacy'))
export const ContainerLinerSections = lazy(() => import('./ContainerLinerSections'))

export const Factory = lazy(()=>import('./FactoryPage'))
export const Workshop = lazy(()=>import('./Manufacturing').then(m=>({default:m.Workshop})))

export const Applications = lazy(() => import('./Applications'))
export const Materials = lazy(() => import('./Materials'))
export const OrderNotes = lazy(() => import('./OrderNotes'))

export const Portfolio = lazy(()=>import('./Showroom').then(m=>({default:m.Portfolio})))
export const LineFilm = lazy(()=>import('./Showroom').then(m=>({default:m.LineFilm})))
export const SamplePlan = lazy(()=>import('./Showroom').then(m=>({default:m.SamplePlan})))

export const ProjectLinks=lazy(()=>import('./ProjectLinks'))

export const ProcessFilms=lazy(()=>import('./ProcessFilms'))
export const SampleFilms=lazy(()=>import('./SampleFilms'))
export const BrandEdit=lazy(()=>import('./BrandEdit'))
export const MotionSamples=lazy(()=>import('./MotionSamples'))
export const HomeGuides=lazy(()=>import('./HomeGuides'))
