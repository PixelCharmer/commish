// src/lib/email.js
// Builds a copy/paste-friendly HTML email with inline styles.
// Keep it conservative for Outlook/Gmail (tables + simple inline CSS).

function esc(s = "") {
    return String(s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

function fmtNum(n) {
    if (n == null || n === "") return "—";
    const num = Number(n);
    return Number.isFinite(num) ? num.toString() : "—";
}

export function buildRecapEmailHTML({ leagueName, week, notes, awards, teams, games, standings }) {
    const tmap = Object.fromEntries(teams.map(t => [t.id, t]));
    const weekGames = games.filter(g => g.week === Number(week));

    const awardRows = (awards?.awards || []).map(a => {
        if (a.teamId) {
            return `
        <tr>
          <td style="padding:8px 10px;border-bottom:1px solid #e6e8ee;">${esc(a.label)}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #e6e8ee;"><strong>${esc(tmap[a.teamId]?.name || "Unknown")}</strong></td>
          <td style="padding:8px 10px;border-bottom:1px solid #e6e8ee;">${a.score != null ? esc(a.score) + " pts" : ""}</td>
        </tr>`;
        }
        const winner = a.winnerId ? esc(tmap[a.winnerId]?.name || "Unknown") : "—";
        const loser = a.loserId ? esc(tmap[a.loserId]?.name || "Unknown") : "";
        const extra = a.margin != null ? `${a.margin} pt margin` :
            a.score != null ? `${a.score} pts` : "";
        return `
      <tr>
        <td style="padding:8px 10px;border-bottom:1px solid #e6e8ee;">${esc(a.label)}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e6e8ee;"><strong>${winner}</strong>${loser ? ` over ${loser}` : ""}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e6e8ee;">${esc(extra)}</td>
      </tr>`;
    }).join("");

    const gameRows = weekGames.map(g => {
        const home = tmap[g.homeId]?.name || "Home";
        const away = tmap[g.awayId]?.name || "Away";
        return `
      <tr>
        <td style="padding:8px 10px;border-bottom:1px solid #e6e8ee;">${esc(home)}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e6e8ee;">${esc(away)}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e6e8ee;text-align:center;"><strong>${fmtNum(g.homeScore)}</strong></td>
        <td style="padding:8px 10px;border-bottom:1px solid #e6e8ee;text-align:center;"><strong>${fmtNum(g.awayScore)}</strong></td>
      </tr>`;
    }).join("");

    const standingsRows = (standings || []).map((r, i) => `
    <tr>
      <td style="padding:6px 8px;border-bottom:1px solid #e6e8ee;">${i + 1}</td>
      <td style="padding:6px 8px;border-bottom:1px solid #e6e8ee;"><strong>${esc(r.name)}</strong></td>
      <td style="padding:6px 8px;border-bottom:1px solid #e6e8ee;">${r.w}-${r.l}${r.t ? "-" + r.t : ""}</td>
      <td style="padding:6px 8px;border-bottom:1px solid #e6e8ee;">${(r.winp * 100).toFixed(1)}%</td>
      <td style="padding:6px 8px;border-bottom:1px solid #e6e8ee;">${r.pf}</td>
      <td style="padding:6px 8px;border-bottom:1px solid #e6e8ee;">${r.pa}</td>
    </tr>
  `).join("");

    const avg = awards?.stats?.avgScore ?? "—";
    const total = awards?.stats?.totalPoints ?? "—";
    const numGames = awards?.stats?.numGames ?? 0;

    // Inline-styled email HTML
    return `<!doctype html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>${esc(leagueName)} – Week ${esc(week)} Recap</title>
</head>
<body style="margin:0;padding:0;background:#0f1115;color:#e9edf7;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#0f1115;">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="width:640px;max-width:100%;background:#161922;border:1px solid #232838;border-radius:12px;">
          <tr>
            <td style="padding:20px 22px;border-bottom:1px solid #232838;">
              <h1 style="margin:0;font-size:22px;line-height:1.3;color:#e9edf7;">
                ${esc(leagueName)} – Week ${esc(week)} Recap
              </h1>
              <div style="margin-top:6px;color:#afb6c1;font-size:12px;">
                ${numGames} games • Total ${total} pts • Avg ${avg} pts/team
              </div>
            </td>
          </tr>

          <!-- Commissioner Notes -->
          <tr>
            <td style="padding:18px 22px;">
              <h2 style="margin:0 0 8px;font-size:16px;color:#e9edf7;">Commissioner Notes</h2>
              <p style="margin:0;font-size:14px;line-height:1.6;color:#e9edf7;">
                ${esc(notes || "No notes available.")}
              </p>
            </td>
          </tr>

          <!-- Awards -->
          <tr>
            <td style="padding:0 22px 18px;">
              <h2 style="margin:0 0 8px;font-size:16px;color:#e9edf7;">Awards</h2>
              <table width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;background:#0f1320;border:1px solid #232838;border-radius:8px;">
                <thead>
                  <tr>
                    <th align="left" style="padding:8px 10px;border-bottom:1px solid #232838;color:#afb6c1;font-size:12px;">Award</th>
                    <th align="left" style="padding:8px 10px;border-bottom:1px solid #232838;color:#afb6c1;font-size:12px;">Recipient</th>
                    <th align="left" style="padding:8px 10px;border-bottom:1px solid #232838;color:#afb6c1;font-size:12px;">Detail</th>
                  </tr>
                </thead>
                <tbody>
                  ${awardRows || `<tr><td colspan="3" style="padding:10px;color:#afb6c1;">No awards for this week.</td></tr>`}
                </tbody>
              </table>
            </td>
          </tr>

          <!-- Box Scores -->
          <tr>
            <td style="padding:0 22px 18px;">
              <h2 style="margin:0 0 8px;font-size:16px;color:#e9edf7;">Box Scores</h2>
              <table width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;background:#0f1320;border:1px solid #232838;border-radius:8px;">
                <thead>
                  <tr>
                    <th align="left" style="padding:8px 10px;border-bottom:1px solid #232838;color:#afb6c1;font-size:12px;">Home</th>
                    <th align="left" style="padding:8px 10px;border-bottom:1px solid #232838;color:#afb6c1;font-size:12px;">Away</th>
                    <th align="center" style="padding:8px 10px;border-bottom:1px solid #232838;color:#afb6c1;font-size:12px;">H</th>
                    <th align="center" style="padding:8px 10px;border-bottom:1px solid #232838;color:#afb6c1;font-size:12px;">A</th>
                  </tr>
                </thead>
                <tbody>
                  ${gameRows || `<tr><td colspan="4" style="padding:10px;color:#afb6c1;">No games entered.</td></tr>`}
                </tbody>
              </table>
            </td>
          </tr>

          <!-- Standings -->
          <tr>
            <td style="padding:0 22px 22px;">
              <h2 style="margin:0 0 8px;font-size:16px;color:#e9edf7;">Standings</h2>
              <table width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;background:#0f1320;border:1px solid #232838;border-radius:8px;">
                <thead>
                  <tr>
                    <th align="left" style="padding:8px 10px;border-bottom:1px solid #232838;color:#afb6c1;font-size:12px;">#</th>
                    <th align="left" style="padding:8px 10px;border-bottom:1px solid #232838;color:#afb6c1;font-size:12px;">Team</th>
                    <th align="left" style="padding:8px 10px;border-bottom:1px solid #232838;color:#afb6c1;font-size:12px;">Record</th>
                    <th align="left" style="padding:8px 10px;border-bottom:1px solid #232838;color:#afb6c1;font-size:12px;">Win%</th>
                    <th align="left" style="padding:8px 10px;border-bottom:1px solid #232838;color:#afb6c1;font-size:12px;">PF</th>
                    <th align="left" style="padding:8px 10px;border-bottom:1px solid #232838;color:#afb6c1;font-size:12px;">PA</th>
                  </tr>
                </thead>
                <tbody>
                  ${standingsRows || `<tr><td colspan="6" style="padding:10px;color:#afb6c1;">Standings will appear after games are entered.</td></tr>`}
                </tbody>
              </table>
            </td>
          </tr>

        </table>
        <div style="color:#afb6c1;font-size:11px;margin-top:10px;">Generated by Fantasy Commish</div>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
