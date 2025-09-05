export async function generateCommissionerNotes(scores, awards, week, apiKey) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey || ''}`

  const prompt = `Act as a witty fantasy football commissioner writing a league recap email.
Based on the following weekly results and awards, write a short, funny, and engaging paragraph of commissioner notes.
Do not mention specific award winners or scores, but refer to the themes of the week.
If there was a huge blowout, nod to \"leaving no doubt.\" If it was a week of close games, play up the suspense.
Keep it to 4-6 sentences, breezy and playful.

Week: ${week}
Results: ${JSON.stringify(scores, null, 2)}
Awards: ${JSON.stringify(awards, null, 2)}`

  if (!apiKey) {
    // Fallback: local templated blurb
    const hasBlowout = awards?.awards?.some(a => a.key === 'blowout')
    const hasNail = awards?.awards?.some(a => a.key === 'nail')
    const avg = awards?.stats?.avgScore
    const vibe = hasBlowout && hasNail ? 'a little bit of everything—steamrollers and squeakers alike' :
                 hasBlowout ? 'no-doubt declarations and scorched earth' :
                 hasNail ? 'white-knuckle finishes and last-refresh miracles' :
                 'classic midseason chaos'
    return `Week ${week} delivered ${vibe}. The fantasy gods clearly enjoyed keeping things interesting, and the waiver wire is about to look like a Black Friday doorbuster.
With an average of ${avg ?? 'N/A'} points per team, managers flexed plenty of upside while discovering a few bench decisions they’ll be thinking about all week.
Onward to next Sunday—may your FLEX be fearless and your tilt be brief.`
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          { role: 'user', parts: [{ text: prompt }] }
        ],
        safetySettings: [
          { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' }
        ],
        generationConfig: {
          temperature: 0.9,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 300
        }
      })
    })
    const data = await res.json()
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text
    return text || 'Commissioner notes could not be generated. (Empty response)'
  } catch (e) {
    return 'Commissioner notes could not be generated. (' + (e?.message || 'Unknown error') + ')'
  }
}
