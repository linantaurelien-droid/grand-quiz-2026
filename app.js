$("create").onclick = () => {
  const name = hostNickname();
  if (!name) return toast("Entre ton pseudo d'animateur.");
  if (!socket.connected) return toast("Connexion au serveur en cours, réessaie dans 2s.");

  let responded = false;
  const timer = setTimeout(() => {
    if (!responded) toast("Pas de réponse du serveur (vérifie Render / logs).");
  }, 5000);

  socket.emit("room:create", { name }, (r) => {
    responded = true;
    clearTimeout(timer);
    if (!r?.ok) toast(r?.error || "Erreur création.");
    else toast("Salon créé (animateur hors jeu).");
  });
};
