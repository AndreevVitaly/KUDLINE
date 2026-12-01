import {useEffect, useState} from 'react'
import {ArrowUpRight} from 'lucide-react'
import {Link} from 'react-router-dom'
import {Seo} from '../components/common/Seo'
import {api, fallbackDirection} from '../services/api'
import type {Direction} from '../types'

export function HomeLandingPage() {
  const [services, setServices] = useState<Direction[]>([fallbackDirection])

  useEffect(() => {
    api.directions().then(setServices)
  }, [])

  const servicePreview = services.slice(0, 3)

  return <>
    <Seo title="КУДЛАЙН — производство и монтаж металлоконструкций" description="Производство и монтаж строительных и архитектурных металлоконструкций. Собственное производство в Выборге. Работаем по Ленинградской области."/>
    <section className="hero"><img src="/images/architectural-steel-hero.png" alt="Иллюстрация архитектурной металлоконструкции"/><div className="hero-shade"/><div className="shell hero-content"><span className="eyebrow">Производственная компания · Выборг</span><h1>Производство и монтаж <em>металлоконструкций</em> по Ленинградской области</h1><p>Изготавливаем и монтируем строительные и архитектурные металлоконструкции на собственной производственной площадке.</p><div className="hero-actions"><Link className="button" to="/request">Рассчитать проект <ArrowUpRight/></Link><Link className="button ghost" to="/projects">Наши проекты <ArrowUpRight/></Link></div></div><small className="image-caption">Иллюстративная визуализация. Будет заменена фотографией объекта КУДЛАЙН.</small></section>

    <section className="home-essentials"><div className="shell"><div className="home-essentials-head"><div><span className="section-no">Основные направления</span><h2>Чем мы занимаемся</h2></div><Link className="text-link" to="/services">Все услуги →</Link></div><div className="home-service-grid">{servicePreview.map((service, index) => <Link className="home-service-card" to={`/services/${service.slug}`} key={service.slug}><span>{String(index + 1).padStart(2, '0')}</span><h3>{service.title}</h3><ArrowUpRight/></Link>)}</div><div className="home-bottom-cta"><p>Есть чертежи или техническое задание?</p><Link className="button" to="/request">Отправить проект на расчёт <ArrowUpRight/></Link></div></div></section>
  </>
}
