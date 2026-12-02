// Deutsche Chatnachrichten. Platzhalter lauten wie folgt: {name}.
export default {
  // announcements
  nowPlaying: '▶ Jetzt läuft: {track} ({length}) — auf Wunsch von {user}',
  playFailed: '{title} konnte nicht abgespielt werden — {reason}',
  youtubeBlocked: 'YouTube lehnt die Anfragen dieses Servers ab (oftmals werden die IPs von Rechenzentren geblockt). Die Warteschlange bleibt erhalten. Behebung des Problems: [url]{url}[/url] — danach {prefix}resume.',
  playbackHalted: 'Die Wiedergabe wurde angehalten, weil Titel häufig fehlschlagen: {reason}. Die Warteschlange bleibt erhalten — verwende {prefix}resume um es erneut zu versuchen.',
  live: 'live',

  // generic
  unknownCommand: 'Unbekanntes Kommando. Siehe {prefix}help',
  notAllowed: "Du darfst diesen Bot nicht verwenden.",
  adminOnly: 'Nur Admins dürfen das.',
  notYours: 'Du kannst nur Lieder überspringen oder löschen, die Du hinzugefügt hast.',
  roles: { admin: 'Admin', listener: 'Zuhörer', none: 'Kein Zugriff' },
  panelCode: 'Dein Mendil web-panel code: [b]{code}[/b]. Er kann für 5 Minuten verwendet werden. Wenn Du ihn nicht angefordert hast, kannst Du diese Nachricht ignorieren.',
  shuttingDown: 'Der Bot fährt herunter',
  nothingPlaying: 'Gerade wird nichts abgespielt.',
  pickRange: 'Gib eine Zahl zwischen 1 und {max} ein.',
  busy: "Ich verarbeite gerade sehr viele Anfragen — versuch es später noch einmal.",
  panelUser: 'Das web-panel',
  slowDown: 'Nicht so schnell: versuch es in ein paar Sekunden noch einmal.',
  blockedUrl: "Diese Adresse gehört zu einem privaten Netzwerk, daher werde ich sie nicht aufrufen.",

  // play / queue
  usagePlay: 'Verwendung: {prefix}play <YouTube/Spotify Link oder Suchbegriffe>',
  queueFull: 'Die Warteschlange ist voll (maximal {max} Titel).',
  notFound: 'Konnte nicht gefunden werden: {reason}',
  spotifyRefused: "Spotify gibt unter diesem Link nichts zurück. Entweder der Link ist nicht korrekt oder Spotify möchte es diesem Server nicht zeigen: Spotify ist nicht in jedem Land verfügbar und blockt manche Netzwerke. YouTube Links und Suchanfragen sind unabhängig von Spotify.",
  tooLong: 'Dieser Titel ist zu lang (maximal {max}).',
  noResults: 'Keine Ergebnisse.',
  playlistAdded: '{count} Titel wurden zur Warteschlange hinzugefügt.',
  playlistAddedFrom: '{count} Titel wurden von {name} zur Warteschlange hinzugefügt.',
  tooLongSkipped: ' ({count} Titel wurden wegen ihrer Länge übersprungen)',
  playingNow: 'Spiele: {track} ({length})',
  queued: 'In die Warteschlange eingereit (#{position}): {track} ({length})',

  // search
  usageSearch: 'Verwendung: {prefix}search <Suchbegriffe>',
  searchFailed: 'Suche fehlgeschlagen: {reason}',
  searchResults: 'Ergebnisse — wähle eines mit {prefix}pick <Position>:',
  searchFirst: 'Suche zuerst mit {prefix}search.',

  // playback control
  skipped: 'Übersprungen: {title}',
  stopped: 'Wiedergabe angehalten und Warteschlange geleert.',
  alreadyPaused: 'Die Wiedergabe ist bereits pausiert.',
  paused: 'Wiedergabe pausiert. Verwende {prefix}resume um sie fortzusetzen.',
  notPaused: 'Die Wiedergabe ist nicht pausiert.',
  resumed: 'Wiedergabe fortgesetzt.',
  nowPlayingDetail: 'Spiele: {track} — {elapsed} / {length}{state} — auf Wunsch von {user}',
  pausedTag: ' [Wiedergabe pausiert]',

  // queue management
  queueEmpty: 'Die Warteschlange ist leer.',
  queueMore: '… und {count} weitere',
  queueTotal: 'Aktuell in der Warteschlange: {count}, ~{duration} insgesamt — Schleife: {loop}',
  removed: 'Entfernt: {title}',
  cleared: 'Warteschlange geleert ({count} Titel entfernt).',
  shuffled: 'Warteschlange gemischt.',
  invalidLoop: 'Ungültiger Modus. Optionen: {modes}',
  loopSet: 'Schleife: {mode}',
  loopModes: { off: 'Aus', one: 'Titel', all: 'Warteschlange' },

  // channel self-check (posted once per channel)
  hintCodec: 'Achtung: Dieser Kanal verwendet {codec} (Qualitätsstufe {quality}). Dies mindert die Klangqualität. Ein Admin kann den Audio-Codec zu Opus Music in Qualitätsstufe 10 unstellen (Kanal bearbeiten → Audio).',
  hintQuality: "Achtung: Die Audio-Qualitätsstufe dieses Kanals ist {quality}. Für die Wiedergabe von Musik, sollte ein Admin sie auf 10 erhöhen (Kanal bearbeiten → Audio).",
  hintTalkPower: 'Achtung: Niemand kann mich in diesem Kanal hören. Der Kanal erfordert eine Talk-Power von mindestens {needed} und Ich habe nur {have}. Ein Admin kann mir mehr Talk-Power geben oder mich zum Sprecher ernennen.',

  // whoami
  whoami: '{name}: deine eindeutige ID lautet [b]{uid}[/b], Servergruppen: {groups}, Rolle: {role}. Der Eigentümer den Bots kann diese bei ADMIN_UIDS / ADMIN_GROUPS oder ALLOWED_UIDS / ALLOWED_GROUPS eintragen.',

  // volume / channel
  volume: 'Lautstärke: {volume}%',
  volumeRange: 'Gib einen Wert zwischen 0 und 100 ein.',
  joined: 'Hier bin ich!',
  joinFailed: "Ich konnte deinem Kanal nicht beitreten: {reason}",
  clientNotFound: "Ich konnte dich nicht finden",

  // seek / move / per-user limit
  usageSeek: 'Verwendung: {prefix}seek <1:30 | 90 | +30 | -10>',
  seeked: 'Zu {time} von {length} gesprungen.',
  seekLive: "Livestreams und Radiosender können nicht gesucht werden.",
  usageMove: 'Verwendung: {prefix}move <von> <nach>, Zahlen zwischen 1 und {max} von {prefix}queue.',
  moveNothing: 'Es befindet sich nur ein Titel in der Warteschlange.',
  moved: '{title} wurde zu Position {position} verschoben.',
  userLimit: 'Es warten bereits {max} Titel auf dich in der Warteschlange. Wünsche dir mehr sobald einer abgespielt wurde.',
  userLimitSkipped: ' ({count} ausgelassen:  maximal {max} Titel pro Person)',

  // radio
  radioOn: '📻 Radiosender: {station}',
  radioNow: '📻 {station}: {title}',
  radioStatus: '📻 Das Radio ist an: {station}. Es spielt immer wenn die Warteschlange leer ist.',
  radioIsOff: 'Das Radio ist aus.',
  radioStations: 'Radiosender: {stations}. {prefix}radio <Name or Link> wechselt zwischen den Sendern; {prefix}radio off schaltet es aus.',
  radioNoStations: 'No stations are set up (RADIO_STATIONS). {prefix}radio <link> plays a station by its stream address.',
  radioUnknown: 'Ich kenne keinen Radiosender namens "{name}". Radiosender: {stations}',
  radioSet: '📻 Radio an: {station}. Es spielt immer dann, wenn die Warteschlange leer ist.',
  radioSetLater: '📻 Im Radio läuft {station}. Es startet immer dann, wenn die Warteschlange leer ist.',
  radioTurnedOff: 'Das Radio wurde ausgeschaltet.',
  radioSkip: 'Es läuft gerade das Radio. {prefix}radio off schaltet es aus.',
  radioOffWords: [],

  // help
  commandsTitle: 'Kommandos:',
  help: {
    play: 'Abspielen oder zur Warteschlange hinzufügen (YouTube oder Spotify Link, Wiedergabeliste, Album oder Suchbegriff)',
    playnext: 'Zum Anfang der Warteschlange hinzufügen',
    search: 'Suche auf YouTube und liste 5 Ergebnisse auf',
    pick: 'Wähle ein Suchergebnis von {prefix}search',
    skip: 'Überspringe den aktuellen Titel',
    stop: 'Wiedergabe beenden und Warteschlange leeren',
    pause: 'Wiedergabe pausieren',
    resume: 'Wiedergabe fortsetzen (versucht auch die Wiedergabe nach Fehlern fortzusetzen)',
    np: 'Zeige den aktuellen Titel',
    queue: 'Zeige die Warteschlange',
    remove: 'Entferne einen Titel aus der Warteschlange',
    clear: 'Leere die Warteschlange (die aktuelle Wiedergabe ist davon nicht betroffen)',
    shuffle: 'Mische die Warteschlange',
    loop: 'Schleifenmodus: off (Aus) / track (ein Titel) / queue (gesamte Warteschlange)',
    vol: 'Zeige oder setze die aktuelle Lautstärke',
    move: 'Verschiebe einen Titel in der Warteschlange auf eine andere Position',
    seek: 'Springe zu einer bestimmten Stelle im aktuellen Titel (nur bei eigenen Titeln; Admins: alle Titel)',
    radio: 'Radio, wenn die Warteschlange leer ist: zeig es an; wähle einen Sender; oder schalte es aus',
    join: 'Bewege den Bot in deinen Kanal',
    whoami: 'Zeige deine eindeutige ID und Servergruppen (für die Zugangskontrolle)',
    help: 'Diese Liste',
  },
  usage: {
    play: '<Link | Suchbegriffe>',
    playnext: '<Link | Suchbegriffe>',
    search: '<Suchbegriffe>',
    pick: '<Position>',
    remove: '<Position>',
    loop: '[off|one|all]',
    vol: '[0-100]',
    radio: '[<Name>|<Link>|off]',
    move: '<from> <to>',
    seek: '<1:30 | +30 | -10>',
  },

  // extra command names / loop mode names for this language (English ones always work)
  commandAliases: {},
  loopAliases: loopAliases: {
    Eines: 'one', Eins: 'one',
    Liste: 'all',
  },
};
