import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, MessageSquareText } from "lucide-react";
import { KNOWLEDGE_BASE, getArticle } from "@/lib/cyprus-data";

export function generateStaticParams() {
  return KNOWLEDGE_BASE.map(a => ({ slug: a.slug }));
}

export default function ArticlePage({ params }: { params: { slug: string } }) {
  const article = getArticle(params.slug);
  if (!article) notFound();

  return (
    <article className="mx-auto max-w-3xl animate-fade-up">
      <Link href="/knowledge" className="mb-6 inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> All guides
      </Link>
      <div className="flex items-center gap-3 text-xs text-slate-500">
        <span className="chip">{article.topic}</span>
        <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {article.minutes} min read</span>
      </div>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-white">{article.title}</h1>
      <p className="mt-3 text-slate-400">{article.summary}</p>

      <div className="mt-10 space-y-8">
        {article.sections.map(s => (
          <section key={s.heading}>
            <h2 className="text-lg font-semibold text-white">{s.heading}</h2>
            <p className="mt-2 leading-relaxed text-slate-300">{s.body}</p>
          </section>
        ))}
      </div>

      <div className="glass mt-12 flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <h3 className="font-semibold text-white">Questions about your specific case?</h3>
          <p className="mt-1 text-sm text-slate-400">The AI assistant knows this guide and your profile.</p>
        </div>
        <Link href="/chat" className="btn-primary">
          <MessageSquareText className="h-4 w-4" /> Ask the AI
        </Link>
      </div>

      <p className="mt-8 text-xs text-slate-500">ℹ️ General guidance, not legal advice. Rules change — verify current requirements with CRMD or a lawyer before filing.</p>
    </article>
  );
}
