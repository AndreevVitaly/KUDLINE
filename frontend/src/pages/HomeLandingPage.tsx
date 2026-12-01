import {useEffect, useState} from 'react'
import {ArrowUpRight} from 'lucide-react'
import {Link} from 'react-router-dom'
import {Seo} from '../components/common/Seo'
import {api, fallbackDirection} from '../services/api'
import type {Direction, Project} from '../types'

export function HomeLandingPage() {
  const [services, setServices] = useState<Direction[]>([fallbackDirection])
  const [projects, setProjects] = useState<Project[]>([])

  useEffect(() => {
    api.directions().then(setServices)
    api.projects(true).then(setProjects)
  }, [])

  const servicePreview = services.slice(0, 3)
  const projectPreview = projects.slice(0, 2)

  return <>
    <Seo title="КУДЛАЙН — производство и монтаж металлоконструкций" description="Производство и монтаж строительных и архитектурных металлоконструкций. Собственное производство в Выборге. Работаем по Ленинградской области."/>
    <section className="hero"><img src="/images/architectural-steel-hero.png" alt="Иллюстрация архитектурной металлоконструкции"/><div className="hero-shade"/><div className="shell hero-content"><span className="eyebrow">Производственная компания · Выборг</span><h1>Производство и монтаж <em>металлоконструкций</em> по Ленинградской области</h1><p>Изготавливаем и монтируем строительные и архитектурные металлоконструкции на собственной производственной площадке.</p><div className="hero-actions"><Link className="button" to="/request">Рассчитать проект <ArrowUpRight/></Link><Link className="button ghost" to="/projects">Наши проекты <ArrowUpRight/></Link></div></div><small className="image-caption">Иллюстративная визуализация. Будет заменена фотографией объекта КУДЛАЙН.</small></section>

    <section className="section home-intro"><div className="shell home-intro-grid"><div><span className="section-no">01 / КУДЛАЙН</span><h2>Инженерная задача — единый результат</h2></div><div><p className="lead">Производственная компания полного цикла: от подготовки решения до изготовления и монтажа на объекте.</p><Link className="text-link" to="/about">О компании →</Link></div></div></section>

    <section className="section directions"><div className="shell"><div className="section-head"><div><span className="section-no">02 / Основные направления</span><h2>Услуги</h2></div><Link className="text-link" to="/services">Смотреть все услуги →</Link></div><div className="direction-list">{servicePreview.map((service, index) => <article className="direction-card" key={service.slug}><span className="direction-index">{String(index + 1).padStart(2, '0')}</span><div><h3>{service.title}</h3><p>{service.short_description}</p></div><Link to={`/services/${service.slug}`} aria-label={`Подробнее: ${service.title}`}><ArrowUpRight/></Link></article>)}</div></div></section>

    <section className="section home-capabilities"><div className="shell"><div className="section-head"><div><span className="section-no">03 / Возможности</span><h2>Как устроена работа</h2></div></div><div className="home-link-grid"><Link to="/production" className="home-link-card"><span>Производственная база</span><h3>Собственная площадка в Выборге</h3><p>Оборудование, производственный цикл и адрес площадки.</p><strong>О производстве <ArrowUpRight/></strong></Link><Link to="/advantages" className="home-link-card"><span>Организация проекта</span><h3>Изготовление и монтаж в одном контуре</h3><p>Ответственность, контроль этапов и взаимодействие с заказчиком.</p><strong>Преимущества <ArrowUpRight/></strong></Link></div></div></section>

    <section className="section projects"><div className="shell"><div className="section-head"><div><span className="section-no">04 / Избранные проекты</span><h2>Реализованные объекты</h2></div><Link className="text-link" to="/projects">Все проекты →</Link></div>{projectPreview.length ? <div className="project-grid">{projectPreview.map(project => <Link className="project-card" to={`/projects/${project.slug}`} key={project.slug}>{project.cover_image && <img src={project.cover_image} alt={project.title}/>}<div><span>{[project.location, project.year].filter(Boolean).join(' · ')}</span><h3>{project.title}</h3><p>{project.short_description}</p></div></Link>)}</div> : <div className="projects-empty"><div className="orange-line"/><h3>Портфолио наполняется</h3><p>Публикуем только подтверждённые проекты компании.</p><Link to="/projects">Перейти в портфолио <ArrowUpRight/></Link></div>}</div></section>

    <section className="section inquiry"><div className="shell home-cta"><div><span className="section-no">05 / Новый проект</span><h2>Есть чертежи или техническое задание?</h2><p>Отправьте материалы — изучим задачу и свяжемся с вами.</p></div><Link className="button" to="/request">Отправить проект на расчёт <ArrowUpRight/></Link></div></section>
  </>
}
