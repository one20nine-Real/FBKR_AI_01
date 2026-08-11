"use client";

import { useEffect, useMemo, useState } from "react";
import { getMenuLikeCounts, incrementMenuLike, isSupabaseConfigured } from "../lib/supabase";

type Menu = {
  name: string;
  category: string;
  description: string;
  price: string;
  distance: string;
  time: string;
  rating: string;
  emoji: string;
  color: string;
  tags: string[];
};

const menus: Menu[] = [
  { name: "제육볶음 정식", category: "한식", description: "불향 가득 매콤달콤한 제육과 따뜻한 집밥 한 상", price: "₩10,000", distance: "3분", time: "12분", rating: "4.8", emoji: "🥘", color: "coral", tags: ["든든해요", "밥심"] },
  { name: "바질 치킨 파니니", category: "양식", description: "바삭하게 구운 치아바타에 닭가슴살과 생바질", price: "₩9,500", distance: "5분", time: "8분", rating: "4.7", emoji: "🥪", color: "sage", tags: ["가벼워요", "빠른 식사"] },
  { name: "마제소바", category: "일식", description: "고소한 특제 소스와 탱글한 면, 반숙 계란의 조합", price: "₩11,000", distance: "7분", time: "15분", rating: "4.9", emoji: "🍜", color: "butter", tags: ["새로운 맛", "면요리"] },
  { name: "쉬림프 아보카도 샐러드", category: "샐러드", description: "통통한 새우와 아보카도, 상큼한 레몬 드레싱", price: "₩12,500", distance: "4분", time: "6분", rating: "4.6", emoji: "🥗", color: "mint", tags: ["건강해요", "가벼워요"] },
  { name: "얼큰 순두부찌개", category: "한식", description: "보글보글 끓인 순두부와 계란, 오늘의 반찬 세 가지", price: "₩9,000", distance: "2분", time: "10분", rating: "4.8", emoji: "🍲", color: "tomato", tags: ["따뜻해요", "밥심"] },
  { name: "소고기 쌀국수", category: "아시안", description: "맑고 깊은 육수에 부드러운 소고기와 숙주 가득", price: "₩10,500", distance: "6분", time: "13분", rating: "4.7", emoji: "🍜", color: "sky", tags: ["깔끔해요", "국물요리"] },
];

const categories = ["전체", "한식", "일식", "양식", "샐러드", "아시안"];

export default function Home() {
  const [category, setCategory] = useState("전체");
  const [budget, setBudget] = useState("전체");
  const [picked, setPicked] = useState<Menu | null>(menus[0]);
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});
  const [likedMenus, setLikedMenus] = useState<Record<string, boolean>>({});
  const [notice, setNotice] = useState("");

  const visibleMenus = useMemo(() => menus.filter((menu) => {
    const categoryMatch = category === "전체" || menu.category === category;
    const price = Number(menu.price.replace(/[^0-9]/g, ""));
    const budgetMatch = budget === "전체" || (budget === "1만원 이하" ? price <= 10000 : price > 10000);
    return categoryMatch && budgetMatch;
  }), [category, budget]);

  useEffect(() => {
    getMenuLikeCounts(menus.map((menu) => menu.name)).then(setLikeCounts).catch(() => undefined);
  }, []);

  async function handleLike(menuName: string) {
    const previous = likeCounts[menuName] ?? 0;
    setLikeCounts((current) => ({ ...current, [menuName]: previous + 1 }));
    setLikedMenus((current) => ({ ...current, [menuName]: true }));
    try {
      const savedCount = await incrementMenuLike(menuName);
      setLikeCounts((current) => ({ ...current, [menuName]: savedCount }));
    } catch {
      setLikeCounts((current) => ({ ...current, [menuName]: previous }));
      setLikedMenus((current) => ({ ...current, [menuName]: false }));
      setNotice(isSupabaseConfigured ? "좋아요 저장에 실패했어요." : "Supabase 환경 변수를 먼저 설정해 주세요.");
      window.setTimeout(() => setNotice(""), 2600);
    }
  }

  function pickMenu() {
    const pool = visibleMenus.length ? visibleMenus : menus;
    const next = pool[Math.floor(Math.random() * pool.length)];
    setPicked(next);
    setNotice("오늘의 메뉴를 골라봤어요!");
    window.setTimeout(() => setNotice(""), 2200);
  }

  return (
    <main>
      <nav className="nav wrap">
        <a className="brand" href="#top" aria-label="런치메이트 홈"><span className="brand-mark">✦</span> lunchmate</a>
        <div className="nav-links"><a href="#recommend">오늘의 추천</a><a href="#nearby">주변 맛집</a><button className="profile" aria-label="프로필">MJ</button></div>
      </nav>

      <section className="hero wrap" id="top">
        <div className="hero-copy"><p className="eyebrow">FOR YOUR LUNCH BREAK</p><h1>오늘 점심,<br /><em>뭐 먹지?</em></h1><p className="hero-sub">고민은 짧게, 맛있는 점심은 확실하게.<br />당신의 오늘에 딱 맞는 메뉴를 찾아드려요.</p><button className="primary large" onClick={pickMenu}>메뉴 추천받기 <span>→</span></button></div>
        <div className="hero-art" aria-hidden="true"><div className="sun"></div><div className="plate"><div className="dish">🍱</div></div><span className="scribble one">✳</span><span className="scribble two">~</span><span className="art-note">good food<br />good mood</span></div>
      </section>

      <section className="recommend wrap" id="recommend">
        <div className="section-head"><div><p className="eyebrow">CURATED FOR YOU</p><h2>오늘의 추천 메뉴</h2></div><button className="text-button" onClick={pickMenu}>다시 뽑기 ↗</button></div>
        <div className="filter-row"><span className="filter-label">오늘은</span><div className="pills">{categories.map((item) => <button key={item} className={category === item ? "pill active" : "pill"} onClick={() => setCategory(item)}>{item}</button>)}</div><select value={budget} onChange={(e) => setBudget(e.target.value)} aria-label="예산 선택"><option>전체</option><option>1만원 이하</option><option>1만원 초과</option></select></div>

        {picked && <article className={`featured ${picked.color}`}><div className="featured-art"><div className="food-emoji">{picked.emoji}</div><span className="floating-label">TODAY&apos;S PICK</span><span className="mini-star">✦</span></div><div className="featured-info"><div className="card-top"><span className="category-label">{picked.category}</span><span className="rating">★ {picked.rating}</span></div><h3>{picked.name}</h3><p>{picked.description}</p><div className="meta"><span>⌖ 회사에서 {picked.distance}</span><span>◷ 준비 {picked.time}</span><span>₩ {picked.price.replace("₩", "")}</span></div><div className="card-actions"><button className="primary" onClick={() => setNotice("지도를 열 준비 중이에요!")}>메뉴 보러가기 <span>→</span></button><button className={likedMenus[picked.name] ? "save saved" : "save"} onClick={() => handleLike(picked.name)} aria-label={`${picked.name} 좋아요`}>{likedMenus[picked.name] ? "♥" : "♡"}<small>{likeCounts[picked.name] ?? 0}</small></button></div></div></article>}
        <div className="mini-grid">{visibleMenus.filter((menu) => menu.name !== picked?.name).slice(0, 3).map((menu) => <div className="mini-card" key={menu.name} onClick={() => setPicked(menu)} role="button" tabIndex={0} onKeyDown={(event) => event.key === "Enter" && setPicked(menu)}><span className={`mini-art ${menu.color}`}>{menu.emoji}</span><span className="mini-copy"><strong>{menu.name}</strong><small>{menu.category} · ★ {menu.rating}</small></span><button className={likedMenus[menu.name] ? "mini-like liked" : "mini-like"} onClick={(event) => { event.stopPropagation(); handleLike(menu.name); }} aria-label={`${menu.name} 좋아요`}>♥ {likeCounts[menu.name] ?? 0}</button><span className="chevron">›</span></div>)}</div>
        {!visibleMenus.length && <p className="empty">조건에 맞는 메뉴가 없어요. 다른 취향으로 다시 골라볼까요?</p>}
      </section>

      <section className="nearby wrap" id="nearby"><div className="nearby-title"><p className="eyebrow">NEARBY FAVORITES</p><h2>회사 근처 인기 맛집</h2><p>지금 동료들이 많이 찾고 있어요.</p></div><div className="nearby-list"><div><span className="rank">01</span><strong>소반식당</strong><span>제육볶음 · 한식</span><b>★ 4.9</b></div><div><span className="rank">02</span><strong>면의 온도</strong><span>마제소바 · 일식</span><b>★ 4.8</b></div><div><span className="rank">03</span><strong>그린테이블</strong><span>샐러드 · 건강식</span><b>★ 4.7</b></div></div></section>
      <footer className="footer wrap"><span className="brand"><span className="brand-mark">✦</span> lunchmate</span><span>당신의 점심시간을 더 맛있게</span></footer>
      {notice && <div className="toast">{notice}</div>}
    </main>
  );
}
