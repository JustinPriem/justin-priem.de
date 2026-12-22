/**
 * RAYA — Foto-Daten
 * -----------------------------------------------------------
 * Wird über den Admin-Bereich (admin/) gepflegt — kann aber auch
 * direkt von Hand angepasst werden. Felder:
 *  id        eindeutiger Schlüssel
 *  src       Pfad zum Bild, z.B. "assets/raya/2024-05-12.jpg"
 *  date      Datum im Format "YYYY-MM-DD" (wichtig fürs Sortieren!)
 *  caption   kurze Bildunterschrift (optional)
 */
const RAYA_PHOTOS = [
  {
    "id": "r1",
    "date": "2022-11-06",
    "caption": "Neu bei uns",
    "src": "assets/raya/1785965371697-IMG-20221106-WA0019optimiert.jpg"
  },
  {
    "id": "r2",
    "date": "2023-08-08",
    "caption": "Mystisch",
    "src": "assets/raya/1785965541460-P1020699optimiert.jpg"
  },
  {
    "id": "r3",
    "date": "2022-11-06",
    "caption": "Neu bei uns",
    "src": "assets/raya/1785965336042-IMG-20221106-WA0005optimiert.jpg"
  },
  {
    "id": "r5",
    "date": "2022-11-06",
    "caption": "Neu bei uns",
    "src": "assets/raya/1785965312488-IMG-20221106-WA0003optimiert.jpg"
  },
  {
    "id": "r6",
    "date": "2025-12-13",
    "caption": "Weihnachten",
    "src": "assets/raya/1785965213849-P1040557optimiert.jpg"
  },
  {
    "id": "r7",
    "date": "2025-12-13",
    "caption": "Weihnachten",
    "src": "assets/raya/1785965195931-P1040496optimiert.jpg"
  },
  {
    "id": "r8",
    "date": "2025-12-13",
    "caption": "Weihnachten",
    "src": "assets/raya/1785965170534-P1040411optimiert.jpg"
  },
  {
    "id": "88bd4ebf-09f4-429a-b0f3-6545d851b14a",
    "date": "2025-12-13",
    "caption": "Weihnachten",
    "src": "assets/raya/1785965236446-P1040535optimiert.jpg"
  },
  {
    "id": "41efda5d-584f-4b4b-82cd-18b850156ce2",
    "date": "2022-11-06",
    "caption": "Neu bei uns",
    "src": "assets/raya/1785965355186-IMG-20221106-WA0015optimiert.jpg"
  },
  {
    "id": "de98fb2a-ca45-48a0-b2e1-c934514f1d43",
    "date": "2022-11-06",
    "caption": "Schleckermaul",
    "src": "assets/raya/2022-11-06-IMG-20221106-WA0006.jpg"
  },
  {
    "id": "8e0b3f80-5008-4fd3-b235-9f7ad59ee126",
    "date": "2023-03-14",
    "caption": "Knautschgesicht",
    "src": "assets/raya/2023-03-14-P1010651.jpg"
  },
  {
    "id": "07b3f166-1c1a-49ac-98d0-b71f4b54e41a",
    "date": "2023-03-15",
    "caption": "Schlafmütze",
    "src": "assets/raya/2023-03-15-P1010772.jpg"
  },
  {
    "id": "b573d4f5-bedf-4f0e-a85f-5958142a5b25",
    "date": "2023-03-18",
    "caption": "Nasenkontrolle",
    "src": "assets/raya/2023-03-18-P1020006.jpg"
  },
  {
    "id": "51da4eb4-ce62-4111-bcee-e70070588473",
    "date": "2023-04-22",
    "caption": "Sonnenbad mit Grinsen",
    "src": "assets/raya/2023-04-22-P1020221.jpg"
  },
  {
    "id": "efb10342-3c95-448e-b548-e53afbfd8a4b",
    "date": "2023-04-30",
    "caption": "Zu hell hier",
    "src": "assets/raya/2023-04-30-P1020320.jpg"
  },
  {
    "id": "b455ee5e-590d-4f46-a7d5-1b6fdd242c87",
    "date": "2023-04-30",
    "caption": "Kopfüber im Gras",
    "src": "assets/raya/2023-04-30-P1020363.jpg"
  },
  {
    "id": "48956b64-4400-497b-90e5-639fe96b81bf",
    "date": "2023-07-18",
    "caption": "Sommerlaune",
    "src": "assets/raya/2023-07-18-P1020557.jpg"
  },
  {
    "id": "31b3f19d-98a2-4c42-b122-ff7290d7b8bf",
    "date": "2023-07-26",
    "caption": "Von oben betrachtet",
    "src": "assets/raya/2023-07-26-P1020616.jpg"
  },
  {
    "id": "cc985ec5-e4ff-4081-ba59-013007d93177",
    "date": "2023-09-19",
    "caption": "Deckenburg",
    "src": "assets/raya/2023-09-19-P1020700.jpg"
  },
  {
    "id": "2333d228-78e3-4a20-b2c3-102dadd9e4ec",
    "date": "2023-12-03",
    "caption": "Ab durch den Schnee",
    "src": "assets/raya/2023-12-03-P1030857.jpg"
  },
  {
    "id": "65712ba0-124c-49b1-b34f-8171190ae8d6",
    "date": "2023-12-03",
    "caption": "Schnee auf der Nase",
    "src": "assets/raya/2023-12-03-P1030889.jpg"
  },
  {
    "id": "eebfb1d9-7b8a-4999-ba17-8964b60dba56",
    "date": "2023-12-03",
    "caption": "Tiefschnee",
    "src": "assets/raya/2023-12-03-P1030895.jpg"
  },
  {
    "id": "589ee7c8-c320-4e90-b0a9-7d4214e26d3a",
    "date": "2023-12-03",
    "caption": "Aussichtsposten",
    "src": "assets/raya/2023-12-03-P1040007.jpg"
  },
  {
    "id": "240b4dcd-438b-4c4a-8f9a-b6cf21296c46",
    "date": "2024-01-03",
    "caption": "Ganz nah dran",
    "src": "assets/raya/2024-01-03-P1040016.jpg"
  },
  {
    "id": "e9ca389d-3de8-42b4-9f0d-43752bf54a51",
    "date": "2025-06-21",
    "caption": "Rücken schubbern",
    "src": "assets/raya/2025-06-21-P1040206.jpg"
  },
  {
    "id": "ee8b8e74-a4d4-4d96-9d0e-5a7530889be5",
    "date": "2025-06-21",
    "caption": "Bestes Grinsen",
    "src": "assets/raya/2025-06-21-P1040216.jpg"
  },
  {
    "id": "9bb6b173-e659-4379-9cad-2c26b1fd4db5",
    "date": "2025-06-21",
    "caption": "Kurze Pause",
    "src": "assets/raya/2025-06-21-P1040220.jpg"
  },
  {
    "id": "151e5170-49ee-44a2-ad78-0a4e141bd6e8",
    "date": "2025-10-02",
    "caption": "Zunge raus fürs Publikum",
    "src": "assets/raya/2025-10-02-P1040273x.jpg"
  },
  {
    "id": "9e410011-3cd3-4f6d-8448-9f74fa4c8ad6",
    "date": "2025-10-02",
    "caption": "Die Kühe schauen zu",
    "src": "assets/raya/2025-10-02-P1040287x.jpg"
  }
];
