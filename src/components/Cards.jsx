import { asset } from "../lib/asset.js";
import { Link } from "react-router-dom";
import { fileUrl } from "../lib/supabase.js";
import { sortPhotos, thDate } from "../lib/format.js";

export const coverUrl = (photos) => (photos?.length ? fileUrl(sortPhotos(photos)[0].path) : asset("camp-sign.jpg"));

function Card({ to, img, tag, title, date }) {
  return (
    <Link to={to} className="card flex flex-col overflow-hidden transition-transform duration-200 hover:-translate-y-[3px]">
      <div className="aspect-[16/10] bg-soft bg-cover bg-center" style={{ backgroundImage: `url("${img}")` }} />
      <div className="flex flex-1 flex-col gap-1.5 px-3.5 pb-4 pt-3">
        <span className="tag">{tag}</span>
        <h3 className="line-clamp-2 text-[16.5px] font-bold">{title}</h3>
        <span className="whitespace-nowrap text-sm text-mute">{date}</span>
      </div>
    </Link>
  );
}

export const NewsCard = ({ n }) => <Card to={`/news/${n.id}`} img={coverUrl(n.photos)} tag="ข่าวประชาสัมพันธ์" title={n.title} date={thDate(n.published_on)} />;
export const AlbumCard = ({ a }) => <Card to={`/activity/${a.id}`} img={coverUrl(a.photos)} tag={`ภาพกิจกรรม · ${a.photos?.length || 0} ภาพ`} title={a.title} date={thDate(a.taken_on)} />;

/** ตาราง 5 คอลัมน์ (แท็บเล็ต 3, มือถือ 2) */
export const Grid5 = ({ children }) => (
  <div className="grid grid-cols-2 gap-4 min-[601px]:grid-cols-3 min-[1001px]:grid-cols-5">{children}</div>
);
