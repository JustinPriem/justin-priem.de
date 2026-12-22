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
  },
  {
    "id": "01209b6e-4a57-4809-82fc-c8062ff5aedb",
    "date": "2022-11-06",
    "caption": "Erster Herbst im Garten",
    "src": "assets/raya/2022-11-06-IMG-20221106-WA0001.jpg"
  },
  {
    "id": "cfef897a-23d8-433f-8bad-12af5efabcfc",
    "date": "2022-11-06",
    "caption": "Fragender Blick",
    "src": "assets/raya/2022-11-06-IMG-20221106-WA0004.jpg"
  },
  {
    "id": "3f25d2d7-af96-4911-a311-e44a2543832f",
    "date": "2022-11-06",
    "caption": "Nase in den Wind",
    "src": "assets/raya/2022-11-06-IMG-20221106-WA0007.jpg"
  },
  {
    "id": "f4c6c701-fb93-4124-9126-fab7215bba9f",
    "date": "2022-11-06",
    "caption": "Garten-Porträt",
    "src": "assets/raya/2022-11-06-IMG-20221106-WA0010.jpg"
  },
  {
    "id": "54942293-cac3-42dc-9f0b-b4a1440e40c2",
    "date": "2022-11-06",
    "caption": "Edles Profil",
    "src": "assets/raya/2022-11-06-IMG-20221106-WA0012.jpg"
  },
  {
    "id": "b3ba1828-61e7-4c60-995f-c49d70f8034e",
    "date": "2022-11-06",
    "caption": "Brav sitzen",
    "src": "assets/raya/2022-11-06-IMG-20221106-WA0014.jpg"
  },
  {
    "id": "41dbdd30-3982-45e4-b42b-e098272d30a0",
    "date": "2022-11-06",
    "caption": "Kleine Statue",
    "src": "assets/raya/2022-11-06-IMG-20221106-WA0016.jpg"
  },
  {
    "id": "09ebe2f0-50d2-4495-b8f2-216ecab37c78",
    "date": "2022-11-06",
    "caption": "Auf dem Baumstumpf",
    "src": "assets/raya/2022-11-06-IMG-20221106-WA0018.jpg"
  },
  {
    "id": "7e9456a1-7918-4e07-b210-65b2e24a0860",
    "date": "2022-11-06",
    "caption": "Vor der Hecke",
    "src": "assets/raya/2022-11-06-IMG-20221106-WA0023.jpg"
  },
  {
    "id": "522bfffc-653c-4cf7-bc3b-0861b691d77d",
    "date": "2022-11-06",
    "caption": "Männchen machen",
    "src": "assets/raya/2022-11-06-IMG-20221106-WA0027.jpg"
  },
  {
    "id": "80bf2b36-315c-4dd4-b40d-ce10a9f2d994",
    "date": "2022-11-06",
    "caption": "Was ist da oben?",
    "src": "assets/raya/2022-11-06-IMG-20221106-WA0031.jpg"
  },
  {
    "id": "2d4af7ac-1b8a-45d4-9d3e-a613c64fb056",
    "date": "2023-03-14",
    "caption": "Kuschelkörbchen",
    "src": "assets/raya/2023-03-14-P1010642.jpg"
  },
  {
    "id": "8239f183-46b9-4996-aae9-1e89cbf5037d",
    "date": "2023-03-14",
    "caption": "Schwere Lider",
    "src": "assets/raya/2023-03-14-P1010650.jpg"
  },
  {
    "id": "46defa6b-cd25-46b5-95cd-4542e992d064",
    "date": "2023-03-15",
    "caption": "Seitenblick",
    "src": "assets/raya/2023-03-15-P1010684.jpg"
  },
  {
    "id": "48402518-dad5-44f6-9c66-2f8a13e5875f",
    "date": "2023-03-15",
    "caption": "Abendspaziergang",
    "src": "assets/raya/2023-03-15-P1010713.jpg"
  },
  {
    "id": "cd621fb9-d363-4a6e-9de5-41a91c7b3ec8",
    "date": "2023-03-15",
    "caption": "Stadtlichter",
    "src": "assets/raya/2023-03-15-P1010740.jpg"
  },
  {
    "id": "d6da38cc-c9c7-4a91-8f69-ee27a353faa7",
    "date": "2023-03-15",
    "caption": "Kinn abgelegt",
    "src": "assets/raya/2023-03-15-P1010770.jpg"
  },
  {
    "id": "d71588d9-e10f-4204-803b-aff009929ceb",
    "date": "2023-03-16",
    "caption": "Eingerollt",
    "src": "assets/raya/2023-03-16-P1010784.jpg"
  },
  {
    "id": "80322bd2-55e6-4843-81ff-2c159dc46a2f",
    "date": "2023-03-17",
    "caption": "Waldporträt",
    "src": "assets/raya/2023-03-17-P1010852.jpg"
  },
  {
    "id": "09aa0d6f-898f-4c06-8fb2-197d05f9ac4a",
    "date": "2023-03-17",
    "caption": "Blick in die Kamera",
    "src": "assets/raya/2023-03-17-P1010855.jpg"
  },
  {
    "id": "40d3d399-cd84-42ac-babc-b8b19c56a19f",
    "date": "2023-03-17",
    "caption": "Thron auf dem Sofa",
    "src": "assets/raya/2023-03-17-P1010865.jpg"
  },
  {
    "id": "bd116896-bd26-4082-b874-ac64bacf1365",
    "date": "2023-03-18",
    "caption": "Fischauge im Wohnzimmer",
    "src": "assets/raya/2023-03-18-P1020007.jpg"
  },
  {
    "id": "c427e290-9688-419b-aee5-2fee84997e95",
    "date": "2023-03-22",
    "caption": "Pause auf der Wiese",
    "src": "assets/raya/2023-03-22-P1020055.jpg"
  },
  {
    "id": "b3365ee5-bc81-4599-8508-897848336299",
    "date": "2023-03-22",
    "caption": "Vor den Baumriesen",
    "src": "assets/raya/2023-03-22-P1020063.jpg"
  },
  {
    "id": "5d0472e4-9c38-4891-a367-a1bc12f19e99",
    "date": "2023-03-22",
    "caption": "Auf dem Baumstamm",
    "src": "assets/raya/2023-03-22-P1020074.jpg"
  },
  {
    "id": "70793064-1758-4497-b0dd-a2e0fced7b5b",
    "date": "2023-04-22",
    "caption": "Augen zu und grinsen",
    "src": "assets/raya/2023-04-22-P1020220.jpg"
  },
  {
    "id": "494d5b56-423e-4252-81c2-e2eaa055325d",
    "date": "2023-04-22",
    "caption": "Breites Lachen",
    "src": "assets/raya/2023-04-22-P1020222.jpg"
  },
  {
    "id": "bed3f2a8-b829-4078-b27d-9c1ee812a0c4",
    "date": "2023-04-22",
    "caption": "Frühlingsgras",
    "src": "assets/raya/2023-04-22-P1020248.jpg"
  },
  {
    "id": "41968511-a70e-4621-b926-41526c2aca9a",
    "date": "2023-04-22",
    "caption": "Fröhlich im Grünen",
    "src": "assets/raya/2023-04-22-P1020257.jpg"
  },
  {
    "id": "5fd6bd78-8bcc-4b92-8eeb-66985448fbaf",
    "date": "2023-04-22",
    "caption": "Frühlingswiese",
    "src": "assets/raya/2023-04-22-P1020259.jpg"
  },
  {
    "id": "a908496a-9fd8-42f0-8954-eb7f584a4e70",
    "date": "2023-04-22",
    "caption": "Unterwegs",
    "src": "assets/raya/2023-04-22-P1020262.jpg"
  },
  {
    "id": "5dd13877-527d-4501-85ad-7b0dd740c588",
    "date": "2023-04-22",
    "caption": "Ausblick ins Tal",
    "src": "assets/raya/2023-04-22-P1020273.jpg"
  },
  {
    "id": "4016df0d-e0c6-4eb9-b78a-e5ed165d1e1c",
    "date": "2023-04-22",
    "caption": "Weitblick",
    "src": "assets/raya/2023-04-22-P1020275.jpg"
  },
  {
    "id": "feaee19c-eef1-450c-bf0b-0d55368d9865",
    "date": "2023-04-22",
    "caption": "Hechelpause",
    "src": "assets/raya/2023-04-22-P1020284.jpg"
  },
  {
    "id": "a6df58eb-bb90-47b8-8ee2-83e1d7af10b2",
    "date": "2023-04-26",
    "caption": "Kopf aufs Kissen",
    "src": "assets/raya/2023-04-26-P1020293.jpg"
  },
  {
    "id": "92e9151d-585f-4cf9-bb71-1d09849ee230",
    "date": "2023-04-26",
    "caption": "Mittagsschlaf",
    "src": "assets/raya/2023-04-26-P1020300.jpg"
  },
  {
    "id": "e86a8b3b-958b-4502-a642-b756711d5553",
    "date": "2023-04-30",
    "caption": "Sonne tanken",
    "src": "assets/raya/2023-04-30-P1020325.jpg"
  },
  {
    "id": "7397654f-86cd-42d3-99d6-9b41d3616430",
    "date": "2023-04-30",
    "caption": "Stillgestanden",
    "src": "assets/raya/2023-04-30-P1020335.jpg"
  },
  {
    "id": "93553799-8184-4f20-9c32-503d77eca870",
    "date": "2023-04-30",
    "caption": "Noch mal kopfüber",
    "src": "assets/raya/2023-04-30-P1020364.jpg"
  },
  {
    "id": "4ff47197-4e35-49ad-aa0b-b873faed0221",
    "date": "2023-07-18",
    "caption": "Trockene Wiese",
    "src": "assets/raya/2023-07-18-P1020556.jpg"
  },
  {
    "id": "db1893c2-f5d4-4309-b209-e2d002165a9d",
    "date": "2023-07-18",
    "caption": "Hitzefrei",
    "src": "assets/raya/2023-07-18-P1020559.jpg"
  },
  {
    "id": "e89096dc-ef1d-4662-a52d-e52983296f58",
    "date": "2023-07-18",
    "caption": "Sommerprofil",
    "src": "assets/raya/2023-07-18-P1020562.jpg"
  },
  {
    "id": "0d2a21c3-cab9-4436-b4df-d20cf767da81",
    "date": "2023-07-19",
    "caption": "Neonträume",
    "src": "assets/raya/2023-07-19-P1020587.jpg"
  },
  {
    "id": "a5adde8f-2393-4aee-8418-5f3633cd88f2",
    "date": "2023-07-19",
    "caption": "Im roten Licht",
    "src": "assets/raya/2023-07-19-P1020591.jpg"
  },
  {
    "id": "e843df71-e58b-4f7e-995b-cd637f5872b9",
    "date": "2023-07-19",
    "caption": "Sofablick",
    "src": "assets/raya/2023-07-19-P1020596.jpg"
  },
  {
    "id": "8296acff-a708-4880-8ac3-380758f04888",
    "date": "2023-07-19",
    "caption": "Couchpotato",
    "src": "assets/raya/2023-07-19-P1020599.jpg"
  },
  {
    "id": "6b8e5b17-0f36-4ea6-9660-32129deb21e7",
    "date": "2023-07-19",
    "caption": "Sofaecke",
    "src": "assets/raya/2023-07-19-P1020602.jpg"
  },
  {
    "id": "0bd78939-f6df-4c31-9781-db51c4cd7b0a",
    "date": "2023-07-25",
    "caption": "Balkonaussicht",
    "src": "assets/raya/2023-07-25-P1020613.jpg"
  },
  {
    "id": "1d002571-5c35-4dd4-b0b7-8cb3b7c6156e",
    "date": "2023-07-26",
    "caption": "Leckerli?",
    "src": "assets/raya/2023-07-26-P1020615.jpg"
  },
  {
    "id": "0ba9015d-ad02-4c00-be14-3cf6354564ba",
    "date": "2023-07-26",
    "caption": "Im Grünen",
    "src": "assets/raya/2023-07-26-P1020619.jpg"
  },
  {
    "id": "a6dc9bba-4608-49f1-b67a-ed44c6cd2bc1",
    "date": "2023-07-26",
    "caption": "Bitte, bitte",
    "src": "assets/raya/2023-07-26-P1020623.jpg"
  },
  {
    "id": "e82feb6a-179e-4889-b5ed-3e4dc9a50daa",
    "date": "2023-09-08",
    "caption": "Nebelmorgen",
    "src": "assets/raya/2023-09-08-P1020688.jpg"
  },
  {
    "id": "89542767-4c06-49fd-b107-89d5ca6f65a7",
    "date": "2023-09-08",
    "caption": "Im Nebel",
    "src": "assets/raya/2023-09-08-P1020697.jpg"
  },
  {
    "id": "7bf7ff34-04f2-4fa3-b748-7f1f0214c818",
    "date": "2023-10-18",
    "caption": "Herbstlaub",
    "src": "assets/raya/2023-10-18-P1020707.jpg"
  },
  {
    "id": "b59ce9f1-525d-4dc6-b8e1-cc780131a6a9",
    "date": "2023-10-18",
    "caption": "Nasenlecken",
    "src": "assets/raya/2023-10-18-P1020715.jpg"
  },
  {
    "id": "81182737-0252-40ca-b780-50703a5b26d9",
    "date": "2023-10-18",
    "caption": "Herbstallee",
    "src": "assets/raya/2023-10-18-P1020725.jpg"
  },
  {
    "id": "c4bf889d-4e95-4d67-b2af-f4534021e2b9",
    "date": "2023-10-18",
    "caption": "Bodennah",
    "src": "assets/raya/2023-10-18-P1020728.jpg"
  },
  {
    "id": "85f2e39f-065d-4619-b76d-9e5b990cdbb2",
    "date": "2023-10-18",
    "caption": "Herbstporträt",
    "src": "assets/raya/2023-10-18-P1020731.jpg"
  },
  {
    "id": "60b2c76b-3cde-4450-bca4-f1f767a36d56",
    "date": "2023-10-18",
    "caption": "Morgengras",
    "src": "assets/raya/2023-10-18-P1020734.jpg"
  },
  {
    "id": "2635bd1c-e07d-4fbb-aa5f-15f45d11d905",
    "date": "2023-10-18",
    "caption": "Wildes Gras",
    "src": "assets/raya/2023-10-18-P1020742.jpg"
  },
  {
    "id": "fe8eb4e4-0b3a-4f9d-9004-9e2a22ebacf7",
    "date": "2023-10-18",
    "caption": "Versteckt im Gras",
    "src": "assets/raya/2023-10-18-P1020746.jpg"
  },
  {
    "id": "f1168b5b-8f92-4641-b995-c4e70ab20e26",
    "date": "2023-10-18",
    "caption": "Auf dem Holzbalken",
    "src": "assets/raya/2023-10-18-P1020750.jpg"
  },
  {
    "id": "7dab48de-00d6-4094-860b-8a08e14e2800",
    "date": "2023-10-18",
    "caption": "Über die Felder",
    "src": "assets/raya/2023-10-18-P1020752.jpg"
  },
  {
    "id": "f3420163-5fd3-43f8-b4eb-cce9fb7aaa58",
    "date": "2023-10-18",
    "caption": "Rückenansicht",
    "src": "assets/raya/2023-10-18-P1020754.jpg"
  },
  {
    "id": "b4d47a8c-997b-459e-a3fc-7a169add6f21",
    "date": "2023-10-18",
    "caption": "Sonnenblumenfeld",
    "src": "assets/raya/2023-10-18-P1020762.jpg"
  },
  {
    "id": "c99b94dc-fc29-4d6b-b0a7-26c84bd0f7a9",
    "date": "2023-10-18",
    "caption": "Raureif",
    "src": "assets/raya/2023-10-18-P1020764.jpg"
  },
  {
    "id": "87fa645a-c604-4a09-bcd9-c48ffa5b1c44",
    "date": "2023-10-18",
    "caption": "Anschleichen",
    "src": "assets/raya/2023-10-18-P1020769.jpg"
  },
  {
    "id": "76fd19a2-1965-4bda-9fbe-e4993e7a8074",
    "date": "2023-11-13",
    "caption": "Nachdenklich",
    "src": "assets/raya/2023-11-13-P1020788.jpg"
  },
  {
    "id": "987cde98-0f48-40dc-90f1-8923b8a72686",
    "date": "2023-11-17",
    "caption": "Hundeblick",
    "src": "assets/raya/2023-11-17-P1020794.jpg"
  },
  {
    "id": "9533f292-7cef-4b2d-bd23-589a3c5b890b",
    "date": "2023-11-17",
    "caption": "Treuherzig",
    "src": "assets/raya/2023-11-17-P1020795.jpg"
  },
  {
    "id": "66dde053-7a53-461e-b1b6-19681d19442d",
    "date": "2023-11-17",
    "caption": "Skeptischer Blick",
    "src": "assets/raya/2023-11-17-P1020796.jpg"
  },
  {
    "id": "91c6784e-1a13-4870-ad19-33ebcb7155cc",
    "date": "2023-11-17",
    "caption": "Große Augen",
    "src": "assets/raya/2023-11-17-P1020800.jpg"
  },
  {
    "id": "3b0d6653-a257-4df1-8d62-46467dd5feff",
    "date": "2023-11-18",
    "caption": "Zwischen den Tannen",
    "src": "assets/raya/2023-11-18-P1030260.jpg"
  },
  {
    "id": "69549eb2-c69e-4e11-9f7d-3c95561fe62d",
    "date": "2023-11-18",
    "caption": "Waldwächterin",
    "src": "assets/raya/2023-11-18-P1030263.jpg"
  },
  {
    "id": "c41e3478-706a-4e11-bd69-c3cbc12440c0",
    "date": "2023-11-18",
    "caption": "Tannengrün",
    "src": "assets/raya/2023-11-18-P1030265.jpg"
  },
  {
    "id": "5e06054d-b047-4780-88f0-b769439ee586",
    "date": "2023-12-03",
    "caption": "Erster Schnee",
    "src": "assets/raya/2023-12-03-P1030830.jpg"
  },
  {
    "id": "14d3831f-543c-45a5-8f55-30ee894c156a",
    "date": "2023-12-03",
    "caption": "Schneespur",
    "src": "assets/raya/2023-12-03-P1030844.jpg"
  },
  {
    "id": "0d2f4e65-614a-43b6-bae4-16d57c00bafb",
    "date": "2023-12-03",
    "caption": "Schneesprung",
    "src": "assets/raya/2023-12-03-P1030853.jpg"
  },
  {
    "id": "ffa036ec-1f43-48a3-b77f-376bacf15138",
    "date": "2023-12-03",
    "caption": "Schneeflocken fangen",
    "src": "assets/raya/2023-12-03-P1030886.jpg"
  },
  {
    "id": "20b3f4b7-dd5e-44a7-b6aa-501e9c2532f1",
    "date": "2023-12-03",
    "caption": "Hallo da oben",
    "src": "assets/raya/2023-12-03-P1030891.jpg"
  },
  {
    "id": "99ace15c-a88c-4fc4-9f08-df104a7ce6e9",
    "date": "2023-12-03",
    "caption": "Winterwald",
    "src": "assets/raya/2023-12-03-P1030894.jpg"
  },
  {
    "id": "d1faf945-1f12-49f2-9216-72dc2e130d4d",
    "date": "2023-12-03",
    "caption": "Auf der Schneebank",
    "src": "assets/raya/2023-12-03-P1040006.jpg"
  },
  {
    "id": "e998b7d5-28a9-43af-abf6-99ac0f0d1f50",
    "date": "2023-12-03",
    "caption": "Winterpark",
    "src": "assets/raya/2023-12-03-P1040009.jpg"
  },
  {
    "id": "f396d77e-eec1-420b-811a-156bddfde063",
    "date": "2024-01-03",
    "caption": "Fensterplatz",
    "src": "assets/raya/2024-01-03-P1040012.jpg"
  },
  {
    "id": "adf9ff5f-9335-42e5-9bad-7c137ec33030",
    "date": "2024-01-03",
    "caption": "Im Gegenlicht",
    "src": "assets/raya/2024-01-03-P1040013.jpg"
  },
  {
    "id": "fb1580ba-c45f-4109-8c13-acc259810fae",
    "date": "2025-06-21",
    "caption": "Sommerwind",
    "src": "assets/raya/2025-06-21-P1040201.jpg"
  },
  {
    "id": "96f63590-a43e-4a2b-ac71-b233e95c8b15",
    "date": "2025-06-21",
    "caption": "Sommerporträt",
    "src": "assets/raya/2025-06-21-P1040202.jpg"
  },
  {
    "id": "2e6efe7c-5e03-4389-8f61-ff713e9faaef",
    "date": "2025-06-21",
    "caption": "Sommerlachen",
    "src": "assets/raya/2025-06-21-P1040203.jpg"
  },
  {
    "id": "48d5af2f-4ad8-4a7d-905d-0a9bad8aa390",
    "date": "2025-06-21",
    "caption": "Feldweg",
    "src": "assets/raya/2025-06-21-P1040204.jpg"
  },
  {
    "id": "3a965de3-4de1-43f9-813e-28b55831b760",
    "date": "2025-06-21",
    "caption": "Wälzen",
    "src": "assets/raya/2025-06-21-P1040205.jpg"
  },
  {
    "id": "d90412e1-da3e-4ba2-ba1a-e9d0baa86235",
    "date": "2025-06-21",
    "caption": "Beine in die Luft",
    "src": "assets/raya/2025-06-21-P1040207.jpg"
  },
  {
    "id": "374ef044-7205-442a-a61f-263bdd416cc3",
    "date": "2025-06-21",
    "caption": "Zugekniffen",
    "src": "assets/raya/2025-06-21-P1040208.jpg"
  },
  {
    "id": "e87ef360-4757-41dc-a99c-728ea51f2203",
    "date": "2025-06-21",
    "caption": "Unterm Baum",
    "src": "assets/raya/2025-06-21-P1040209.jpg"
  },
  {
    "id": "2db92b2e-18d2-45ba-ba30-403c71c15a3d",
    "date": "2025-06-21",
    "caption": "Ausgestreckt",
    "src": "assets/raya/2025-06-21-P1040213.jpg"
  },
  {
    "id": "2f122d09-52d1-4816-8226-9879d223598a",
    "date": "2025-06-21",
    "caption": "Glücklich",
    "src": "assets/raya/2025-06-21-P1040217.jpg"
  },
  {
    "id": "e43e0182-4264-4651-8ba7-04e9ac3200a2",
    "date": "2025-06-21",
    "caption": "Grasnase",
    "src": "assets/raya/2025-06-21-P1040222.jpg"
  },
  {
    "id": "0119d82e-8ed1-4209-a417-d55d79483739",
    "date": "2025-10-02",
    "caption": "Neue Freunde",
    "src": "assets/raya/2025-10-02-P1040267x.jpg"
  },
  {
    "id": "7e337d2b-8b76-48ae-9904-e7e6012a17d7",
    "date": "2025-10-02",
    "caption": "Abtauchen",
    "src": "assets/raya/2025-10-02-P1040272.jpg"
  },
  {
    "id": "2be9bc92-f605-4fe1-be89-b233253ba393",
    "date": "2025-10-02",
    "caption": "Genießerin",
    "src": "assets/raya/2025-10-02-P1040274x.jpg"
  },
  {
    "id": "41cf1375-698a-487a-a68f-5345354dc1c2",
    "date": "2025-10-02",
    "caption": "Kopf hoch",
    "src": "assets/raya/2025-10-02-P1040276x.jpg"
  },
  {
    "id": "6bbb23fd-0696-4d4c-85b5-481933eacfa6",
    "date": "2025-10-02",
    "caption": "Vor der Herde",
    "src": "assets/raya/2025-10-02-P1040284x.jpg"
  },
  {
    "id": "ac84d8dd-cf6e-49d7-a8ac-cf5ced9ab3eb",
    "date": "2025-10-02",
    "caption": "Wachposten",
    "src": "assets/raya/2025-10-02-P1040286x.jpg"
  },
  {
    "id": "64f2f0f4-5e8f-4f57-bf86-4f4eb7bfda32",
    "date": "2025-10-02",
    "caption": "Nickerchen bei den Kühen",
    "src": "assets/raya/2025-10-02-P1040292.jpg"
  }
];
