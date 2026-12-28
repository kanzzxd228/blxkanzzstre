// Perantara ke API Roblox (Vercel Serverless Function): /api/roblox?username=nama
module.exports = async (req, res) => {
  const username = String(req.query.username || '').trim();
  if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) return res.status(400).json({ error: 'invalid' });
  try {
    const r = await fetch('https://users.roblox.com/v1/usernames/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usernames: [username], excludeBannedUsers: true })
    });
    if (!r.ok) throw new Error('users ' + r.status);
    const user = (await r.json()).data[0];
    if (!user) return res.status(404).json({ error: 'not_found' });
    let avatar = '';
    try {
      const t = await fetch(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${user.id}&size=150x150&format=Png&isCircular=true`);
      avatar = (await t.json()).data[0].imageUrl || '';
    } catch (e) { /* tanpa foto tetap tampilkan nama */ }
    res.setHeader('Cache-Control', 's-maxage=300');
    res.status(200).json({ name: user.name, displayName: user.displayName, avatar });
  } catch (e) {
    res.status(502).json({ error: 'roblox_unavailable' });
  }
};
