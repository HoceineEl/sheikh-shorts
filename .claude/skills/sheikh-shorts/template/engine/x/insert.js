// lay [from, to, shot] over a film's shots; the shot that was running resumes at `to`
export function insert(shots, list) {
  return list.reduce((all, [from, to, shot]) => {
    const sorted = [...all].sort((a, b) => a.at - b.at), after = sorted.findLast((s) => s.at <= to + 0.05), next = sorted.filter((s) => s.at < from || s.at > to + 0.05);
    const resumes = !sorted.some((s) => Math.abs(s.at - to) <= 0.05 && next.includes(s));
    return [...next, { ...shot, at: from }, ...(resumes ? [{ ...after, at: to }] : [])].sort((a, b) => a.at - b.at);
  }, shots);
}
