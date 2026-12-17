import { useState } from 'react'
import './App.css'

const initialEvents = [
  {
    id: 'mystery',
    category: '剧本推理',
    title: '冬夜来信：一起解开一场谜',
    date: '2027-01-16T19:00',
    location: '多伦多 · 市中心',
    venue: '集合地点将在报名后另行通知',
    description: '在冬日夜晚，和新朋友一起走进一段沉浸式故事。无论你是推理高手还是第一次玩，都欢迎加入。',
    host: '周末放映室',
    capacity: 8,
    attending: 5,
    cover: 'mystery',
    emoji: '✦',
    tag: '一起解谜',
  },
  {
    id: 'coffee',
    category: '咖啡聊天',
    title: '周六咖啡漫谈，认识新朋友',
    date: '2027-01-23T14:00',
    location: '多伦多 · 西区',
    venue: '咖啡馆地址将在活动前公布',
    description: '找一家舒服的小店，聊聊最近喜欢的书、电影和生活。不需要准备什么，带上好心情就好。',
    host: '慢慢生活俱乐部',
    capacity: 12,
    attending: 7,
    cover: 'coffee',
    emoji: '☕',
    tag: '轻松社交',
  },
  {
    id: 'walk',
    category: '户外漫步',
    title: '城市散步计划：沿着湖边走走',
    date: '2027-01-31T10:30',
    location: '多伦多 · 湖滨',
    venue: '湖滨集合点将在活动前公布',
    description: '放慢脚步，沿着湖边走一段路。欢迎带相机，也欢迎什么都不带，只来呼吸新鲜空气。',
    host: '一起出走',
    capacity: 15,
    attending: 9,
    cover: 'walk',
    emoji: '☀',
    tag: '周末出发',
  },
]

const categories = ['全部活动', '剧本推理', '咖啡聊天', '户外漫步', '其他']
const storageKey = 'together-event-demo-v1'

function readSaved() {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return { created: [], joined: [] }
    const data = JSON.parse(raw)
    if (!Array.isArray(data.created) || !Array.isArray(data.joined)) throw new Error('Invalid data')
    return data
  } catch {
    return { created: [], joined: [], error: '无法读取本地活动数据，请检查浏览器存储设置。' }
  }
}

function displayDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '时间待定'
  return new Intl.DateTimeFormat('zh-CN', {
    month: 'long', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit',
  }).format(date)
}

function Icon({ name, size = 20 }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const icons = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m16 16 4 4" /></>,
    arrow: <><path d="M5 12h14" /><path d="m14 7 5 5-5 5" /></>,
    back: <><path d="M19 12H5" /><path d="m10 7-5 5 5 5" /></>,
    pin: <><path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2" /></>,
    calendar: <><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M8 3v4M16 3v4M4 10h16" /></>,
    users: <><circle cx="9" cy="8" r="3" /><path d="M3 19v-1a6 6 0 0 1 12 0v1M16 6a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 5" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" {...common}>{icons[name]}</svg>
}

function Cover({ event, large = false }) {
  return (
    <div className={`event-cover ${event.cover || 'other'} ${large ? 'cover-large' : ''}`} aria-hidden="true">
      <span className="cover-orb orb-one" /><span className="cover-orb orb-two" />
      <span className="cover-doodle">{event.emoji || '✳'}</span>
      <span className="cover-label">{event.tag || 'GOOD TIMES AHEAD'}</span>
      <span className="cover-sparkle">✳</span>
    </div>
  )
}

function EventCard({ event, onOpen, joined }) {
  const count = event.attending + (joined ? 1 : 0)
  return (
    <button className="event-card" onClick={() => onOpen(event.id)}>
      <Cover event={event} />
      <div className="card-content">
        <div className="card-meta"><span>{event.category}</span><span>{joined ? '已报名' : '开放报名'}</span></div>
        <h3>{event.title}</h3>
        <p><Icon name="calendar" size={16} />{displayDate(event.date)}</p>
        <p><Icon name="pin" size={16} />{event.location}</p>
        <div className="card-bottom"><span className="avatars"><i>☺</i><i>✳</i><i>♥</i></span><span>{count} 人已报名</span><span className="card-arrow"><Icon name="arrow" size={17} /></span></div>
      </div>
    </button>
  )
}

function CreateForm({ onSubmit, onCancel }) {
  const [form, setForm] = useState({ title: '', category: '咖啡聊天', date: '', location: '', capacity: '10', description: '' })
  const [error, setError] = useState('')
  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value })
  const submit = (event) => {
    event.preventDefault()
    if (!form.title.trim() || !form.location.trim() || !form.description.trim() || !form.date || !Number.isInteger(Number(form.capacity)) || Number(form.capacity) < 1) {
      setError('请填写所有信息，人数上限需为正整数。')
      return
    }
    if (new Date(form.date).getTime() <= Date.now()) {
      setError('请选择未来的活动时间。')
      return
    }
    onSubmit({
      ...form, title: form.title.trim(), location: form.location.trim(), description: form.description.trim(),
      capacity: Number(form.capacity), id: crypto.randomUUID(), host: '我', attending: 0,
      venue: form.location.trim(), cover: 'other', emoji: '✳', tag: '新的相遇',
    })
  }
  return (
    <section className="form-page">
      <button className="back-button" onClick={onCancel}><Icon name="back" size={18} /> 返回活动</button>
      <div className="form-card">
        <span className="eyebrow">LET'S MAKE A PLAN</span><h1>发起一场活动<span> ✳</span></h1>
        <p className="form-intro">一个好点子，就是一场相遇的开始。</p>
        <form onSubmit={submit}>
          <label>活动名称<input name="title" value={form.title} onChange={change} maxLength={60} placeholder="给你的活动起个名字" required /></label>
          <div className="form-row"><label>活动类型<select name="category" value={form.category} onChange={change}>{categories.slice(1).map((category) => <option key={category}>{category}</option>)}</select></label><label>人数上限<input name="capacity" type="number" min="1" step="1" value={form.capacity} onChange={change} required /></label></div>
          <label>活动时间<input name="date" type="datetime-local" value={form.date} onChange={change} required /></label>
          <label>活动地点<input name="location" value={form.location} onChange={change} maxLength={100} placeholder="例如：多伦多 · 市中心" required /></label>
          <label>活动介绍<textarea name="description" value={form.description} onChange={change} maxLength={1000} placeholder="告诉大家，这会是一场怎样的相遇？" rows="4" required /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <p className="form-note">演示版：活动只保存在这台设备的浏览器中，不会公开发布。</p>
          <button className="primary full" type="submit">创建活动 <Icon name="arrow" size={18} /></button>
        </form>
      </div>
    </section>
  )
}

function App() {
  const [saved, setSaved] = useState(readSaved)
  const [page, setPage] = useState('discover')
  const [selectedId, setSelectedId] = useState(null)
  const [category, setCategory] = useState('全部活动')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState(saved.error || '')
  const events = [...saved.created, ...initialEvents]
  const selected = events.find((event) => event.id === selectedId)
  const filtered = events.filter((event) => {
    const matchesCategory = category === '全部活动' || event.category === category
    const matchesSearch = `${event.title} ${event.location} ${event.category}`.toLowerCase().includes(search.trim().toLowerCase())
    return matchesCategory && matchesSearch
  })

  const save = (next) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setSaved(next)
      setNotice('')
      return true
    } catch {
      setNotice('保存失败，浏览器存储可能不可用。请检查设置后重试。')
      return false
    }
  }
  const open = (id) => { setSelectedId(id); setPage('detail'); window.scrollTo(0, 0) }
  const navigate = (next) => { setPage(next); window.scrollTo(0, 0) }
  const toggleJoin = () => {
    const joined = saved.joined.includes(selected.id)
    const next = joined ? saved.joined.filter((id) => id !== selected.id) : [...saved.joined, selected.id]
    save({ created: saved.created, joined: next })
  }
  const joined = selected && saved.joined.includes(selected.id)
  const isFull = selected && selected.attending >= selected.capacity && !joined

  return (
    <div className="app-shell">
      <header className="header"><div className="header-inner">
        <button className="brand" onClick={() => navigate('discover')} aria-label="一起玩，返回首页"><span className="brand-icon">☺</span><span>一起玩<small>GOOD TOGETHER</small></span></button>
        <nav className="desktop-nav" aria-label="主导航"><button className={page === 'discover' ? 'active' : ''} onClick={() => navigate('discover')}>发现活动</button><button className={page === 'mine' ? 'active' : ''} onClick={() => navigate('mine')}>我的活动</button></nav>
        <button className="header-create" onClick={() => navigate('create')}><Icon name="plus" size={17} /><span>发起活动</span></button>
      </div></header>
      {notice && <div className="notice" role="alert">{notice}<button onClick={() => setNotice('')} aria-label="关闭提示"><Icon name="close" size={16} /></button></div>}
      <main>
        {page === 'discover' && <>
          <section className="hero wrap"><div className="hero-copy"><div className="hero-kicker"><span>✦</span> 好时光，从一次相遇开始</div><h1>生活很忙，<br /><em>别忘了一起玩。</em></h1><p>发现有趣的人和活动，把平凡日子过得闪闪发光。</p><button className="primary" onClick={() => document.getElementById('events').scrollIntoView({ behavior: 'smooth' })}>寻找我的下一场活动 <Icon name="arrow" size={18} /></button><div className="hero-foot"><span className="tiny-faces"><i>☺</i><i>✿</i><i>☻</i></span> 下一段美好故事，从这里开始</div></div><div className="hero-art" aria-hidden="true"><div className="art-circle"><span className="art-star star-one">✳</span><span className="art-star star-two">✦</span><div className="art-note"><span className="note-top">A LITTLE PLAN FOR YOU</span><span className="note-face">☺</span><strong>good times<br />are better<br />together.</strong><span className="note-bottom">一起出发吧 ↗</span></div><div className="art-sticker">HELLO<br />FRIEND <span>♥</span></div></div></div></section>
          <section className="events-section" id="events"><div className="wrap"><div className="section-heading"><div><span className="eyebrow">FIND YOUR PEOPLE</span><h2>发现有趣的活动 <span>✳</span></h2><p>挑一个心动的，和大家见面吧。</p></div><label className="search"><Icon name="search" size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="搜索活动、地点" aria-label="搜索活动、地点" /></label></div><div className="category-list" aria-label="活动类型">{categories.map((item) => <button key={item} className={category === item ? 'selected' : ''} onClick={() => setCategory(item)}>{item}</button>)}</div><div className="events-grid">{filtered.map((event) => <EventCard key={event.id} event={event} onOpen={open} joined={saved.joined.includes(event.id)} />)}</div>{filtered.length === 0 && <div className="empty">暂时没有找到符合条件的活动，换个关键词试试吧。 ✳</div>}</div></section>
          <section className="create-banner wrap"><div><span className="eyebrow">YOUR IDEA, OUR NEXT PLAN</span><h2>你的好点子，<br />值得更多人一起参与。</h2><p>想约饭、散步、看电影？发起一场属于你的活动。</p><button className="secondary" onClick={() => navigate('create')}>发起活动 <Icon name="arrow" size={17} /></button></div><div className="banner-art" aria-hidden="true">✷<span>LET'S<br />HANG OUT!</span>✦</div></section>
        </>}
        {page === 'detail' && selected && <section className="detail-page wrap"><button className="back-button" onClick={() => navigate('discover')}><Icon name="back" size={18} /> 返回活动</button><div className="detail-layout"><div><Cover event={selected} large /><div className="detail-copy"><span className="eyebrow">{selected.category} · LET'S HANG OUT</span><h1>{selected.title}</h1><p className="detail-lead">{selected.description}</p><div className="detail-divider" /><h2>活动信息</h2><div className="detail-line"><span><Icon name="calendar" /></span><div><strong>什么时候</strong><p>{displayDate(selected.date)}</p></div></div><div className="detail-line"><span><Icon name="pin" /></span><div><strong>在哪里</strong><p>{selected.location}<br />{selected.venue}</p></div></div><div className="detail-line"><span><Icon name="users" /></span><div><strong>活动人数</strong><p>{selected.attending + (joined ? 1 : 0)} / {selected.capacity} 人</p></div></div></div></div><aside className="booking"><span className="eyebrow">LET'S MEET UP</span><h2>一起去玩吧 ✳</h2><p>由 <strong>{selected.host}</strong> 发起</p><div className="booking-line"><span>活动时间</span><strong>{displayDate(selected.date)}</strong></div><div className="booking-line"><span>报名人数</span><strong>{selected.attending + (joined ? 1 : 0)} / {selected.capacity} 人</strong></div><button className="primary full" disabled={isFull} onClick={toggleJoin}>{joined ? '取消报名' : isFull ? '报名已满' : '我要报名'} {!joined && !isFull && <Icon name="arrow" size={18} />}</button><p className="booking-note">演示版报名仅保存在当前浏览器，不会通知主办方。</p></aside></div></section>}
        {page === 'mine' && <section className="mine-page wrap"><span className="eyebrow">MY LITTLE PLANS</span><h1>我的活动 <span>✳</span></h1><p>那些值得期待的见面，都在这里。</p><h2>我报名的</h2><div className="events-grid">{events.filter((event) => saved.joined.includes(event.id)).map((event) => <EventCard key={event.id} event={event} onOpen={open} joined />)}</div>{!saved.joined.length && <div className="empty">还没有报名的活动，去发现一些好玩的吧。<br /><button className="text-button" onClick={() => navigate('discover')}>发现活动 →</button></div>}<h2>我发起的</h2><div className="events-grid">{saved.created.map((event) => <EventCard key={event.id} event={event} onOpen={open} joined={saved.joined.includes(event.id)} />)}</div>{!saved.created.length && <div className="empty">还没有发起活动，把你的想法变成一次相遇吧。<br /><button className="text-button" onClick={() => navigate('create')}>发起活动 →</button></div>}</section>}
        {page === 'create' && <CreateForm onCancel={() => navigate('discover')} onSubmit={(event) => { if (save({ created: [event, ...saved.created], joined: saved.joined })) open(event.id) }} />}
      </main>
      <footer className="footer"><div className="wrap footer-inner"><div><div className="footer-brand"><span className="brand-icon">☺</span> 一起玩</div><p>让每一次相遇，都有点不一样。</p></div><div className="footer-note">CONNECTIONS MAKE LIFE SWEETER <span>✳</span><br />独立概念演示 · 非微信小程序 · 数据仅存于本地</div></div></footer>
      <nav className="mobile-nav" aria-label="移动导航"><button className={page === 'discover' ? 'active' : ''} onClick={() => navigate('discover')}>⌂<span>发现</span></button><button className="mobile-add" onClick={() => navigate('create')} aria-label="发起活动"><Icon name="plus" size={24} /></button><button className={page === 'mine' ? 'active' : ''} onClick={() => navigate('mine')}>♡<span>我的</span></button></nav>
    </div>
  )
}

export default App
