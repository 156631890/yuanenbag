import { useEffect, useState } from 'react'
import { tx, type Lang } from './data'
import { href } from './routes'
import { analyticsChoice, analyticsId, setAnalyticsChoice, startAnalytics, type AnalyticsChoice } from './analytics'
import './analytics-consent.css'

export default function AnalyticsConsent({ lang, showSettings }: { lang: Lang; showSettings: boolean }) {
  const [enabled, setEnabled] = useState(false)
  const [open, setOpen] = useState(false)
  const t = (en: string, zh: string, es: string) => tx(en, zh, es)[lang]
  useEffect(() => {
    if (!analyticsId()) return
    setEnabled(true)
    setOpen(analyticsChoice() === null)
    startAnalytics()
  }, [])
  function choose(value: AnalyticsChoice) {
    setAnalyticsChoice(value)
    setOpen(false)
  }
  if (!enabled) return null
  return <>
    {showSettings && <div className="container analytics-settings"><button className="text-link" onClick={() => setOpen(true)}>{t('Change analytics preference', '更改访问统计偏好', 'Cambiar preferencia de estadísticas')}</button></div>}
    {open && <section className="analytics-consent" aria-label={t('Optional visitor statistics', '可选访问统计', 'Estadísticas de visitas opcionales')}>
      <p>{t('Choose optional measurement. Statistics measure visits and actions. Ad measurement also allows advertising cookies and sends ad-click identifiers to Google to connect ads with enquiries. Enquiry contents are excluded, and personalised ads stay off. You can change your choice on the privacy page.', '请选择是否允许衡量效果。访问统计记录访问与操作；广告效果衡量还会允许广告 Cookie，并向 Google 发送广告点击标识以关联广告与询盘。统计不包含询盘内容，个性化广告保持关闭。您可在隐私页更改选择。', 'Elija la medición opcional. Las estadísticas miden visitas y acciones. Medir anuncios permite además cookies publicitarias y envía identificadores de clic a Google para relacionar anuncios y consultas. Se excluye el contenido de las consultas y la publicidad personalizada sigue desactivada. Puede cambiar su elección en Privacidad.')}</p>
      <div className="analytics-actions"><button className="button outline" onClick={() => choose('denied')}>{t('No thanks', '暂不允许', 'No, gracias')}</button><button className="button outline" onClick={() => choose('granted')}>{t('Statistics only', '仅访问统计', 'Solo estadísticas')}</button><button className="button primary" onClick={() => choose('ads-granted')}>{t('Allow ad measurement', '允许广告效果衡量', 'Permitir medición de anuncios')}</button><a href={href('/privacy/', lang)}>{t('Privacy information', '隐私说明', 'Información de privacidad')}</a></div>
    </section>}
  </>
}
