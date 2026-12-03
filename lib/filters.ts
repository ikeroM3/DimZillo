const num = (v: string | null) => {
  if (v === null || v === '') return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
};

/** Умови для оголошень: кімнати + ціна */
export function listingMatch(sp: URLSearchParams) {
  const match: Record<string, unknown> = { status: 'active' };

  const rooms = num(sp.get('rooms'));
  if (rooms) match.rooms = rooms >= 4 ? { $gte: 4 } : rooms; // 4 = "4+"

  const min = num(sp.get('minPrice'));
  const max = num(sp.get('maxPrice'));
  if (min !== undefined || max !== undefined) {
    match.price = {
      ...(min !== undefined && { $gte: min }),
      ...(max !== undefined && { $lte: max }),
    };
  }
  return match;
}

export function searchRegex(sp: URLSearchParams) {
  const q = sp.get('q')?.trim();
  return q ? q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : null;
}
