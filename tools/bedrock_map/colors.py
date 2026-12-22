"""Blockfarben (Draufsicht) und Biom-Tönungen für die Bedrock-Karte.

Die Farben sind Näherungen der Texturmittelwerte von oben. Unbekannte
Blöcke werden über Namensbestandteile (Farbe, Holzart, Material) eingeordnet.
"""
import re

# Art des Blocks für die Draufsicht
SKIP, WATER, SOLID = 0, 1, 2
# Tönung
NO_TINT, TINT_GRASS, TINT_FOLIAGE = 0, 11, 12  # bewusst != SKIP/WATER/SOLID


def _rgb(h):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


DYES = {
    "white": "e9ecec", "orange": "f07613", "magenta": "bd44b3", "light_blue": "3aafd9",
    "yellow": "f8c527", "lime": "70b919", "pink": "ed8dac", "gray": "3e4447",
    "light_gray": "8e8e86", "silver": "8e8e86", "cyan": "158991", "purple": "792aac",
    "blue": "35399d", "brown": "724728", "green": "546d1b", "red": "a12722", "black": "141519",
}
TERRACOTTA = {
    "white": "d1b2a1", "orange": "a15325", "magenta": "95576c", "light_blue": "706c8a",
    "yellow": "ba8523", "lime": "677534", "pink": "a14e4e", "gray": "392a23",
    "light_gray": "876a61", "silver": "876a61", "cyan": "565b5b", "purple": "764656",
    "blue": "4a3b5b", "brown": "4d3323", "green": "4c532a", "red": "8f3d2e", "black": "251610",
}
CONCRETE = {
    "white": "cfd5d6", "orange": "e06100", "magenta": "a9309f", "light_blue": "2389c6",
    "yellow": "f0af15", "lime": "5ea818", "pink": "d5658e", "gray": "36393d",
    "light_gray": "7d7d73", "silver": "7d7d73", "cyan": "157788", "purple": "64209c",
    "blue": "2c2e8f", "brown": "603b1f", "green": "495b24", "red": "8e2020", "black": "080a0f",
}
# Holzarten: Bretter, Stamm von oben, Laub (None = biomgetönt)
WOODS = {
    "pale_oak": ("e3d9d7", "d0c5c2", "868e7d"),
    "dark_oak": ("432b14", "5a4127", None),
    "oak": ("a2834f", "a7845a", None),
    "spruce": ("735531", "6e5534", "3d5e3d"),
    "birch": ("c0af79", "c4b27b", "6b8f42"),
    "jungle": ("a07351", "a2774d", None),
    "acacia": ("a85a32", "9a5b38", None),
    "mangrove": ("763631", "6e4b33", None),
    "cherry": ("e2b2ac", "b88c8a", "e5abc4"),
    "bamboo": ("c2ad51", "b9a74d", None),
    "crimson": ("653147", "6b3348", None),
    "warped": ("2b6963", "3a5d5c", None),
    "poplar": ("b49a6a", "a08e64", None),
}

# Explizite Farben (Name ohne "minecraft:")
BLOCKS = {
    # Gelände
    "grass_block": ("8db753", TINT_GRASS), "grass": ("8db753", TINT_GRASS),
    "dirt": "866043", "coarse_dirt": "77553b", "dirt_with_roots": "8f6a4f",
    "rooted_dirt": "8f6a4f", "podzol": "5b3f18", "mycelium": "6f6265",
    "grass_path": "94793f", "dirt_path": "94793f", "farmland": "5b3a1e", "mud": "3c393d",
    "packed_mud": "8e6b50", "mud_bricks": "89694f", "clay": "a0a6b3",
    "sand": "dbcfa3", "red_sand": "be6621", "sandstone": "d8cb9b", "red_sandstone": "b5621f",
    "chiseled_sandstone": "d8ca9b", "cut_sandstone": "d9cd9f", "smooth_sandstone": "e0d6aa",
    "gravel": "837f7e", "suspicious_gravel": "837f7e", "suspicious_sand": "d8cb9f",
    "stone": "7e7e7e", "cobblestone": "7a7a7a", "mossy_cobblestone": "6e775f",
    "andesite": "888889", "polished_andesite": "848686", "diorite": "bdbcbd",
    "polished_diorite": "c0c1c2", "granite": "956756", "polished_granite": "9a6a59",
    "deepslate": "505053", "cobbled_deepslate": "4d4d50", "polished_deepslate": "48484a",
    "tuff": "6c6d66", "polished_tuff": "626a62", "calcite": "dfe0dc", "smooth_basalt": "48484e",
    "bedrock": "555555", "obsidian": "0f0b19", "crying_obsidian": "200a3c",
    "dripstone_block": "866b5c", "pointed_dripstone": "81675a",
    "snow": "f9fefe", "snow_layer": "f9fefe", "powder_snow": "f8fdfd",
    "ice": ("91b7fd", SOLID), "packed_ice": "8db4fa", "blue_ice": "74a7fd",
    "brittle_ice": "a4c3f5", "icicle": "b8d2f5", "ice_crystal": "b8d2f5",
    "moss_block": "596e2d", "moss_carpet": "596e2d", "pale_moss_block": "6b7069",
    "pale_moss_carpet": "6b7069", "pale_hanging_moss": "6b7069",
    "amethyst_block": "8562c0", "budding_amethyst": "8460bb",
    "magma": "8e3f1f", "netherrack": "622626", "soul_sand": "51402f", "soul_soil": "4b3a2e",
    "lava": "cf5b12", "flowing_lava": "cf5b12", "fire": "d58c2a",
    "sculk": "0d1e24", "sculk_catalyst": "0f2026", "sculk_sensor": "0f3640",
    "sculk_shrieker": "c6cdaa", "sulfur": "d4c45a", "potent_sulfur": "c9b93f",
    "sulfur_spike": "d4c45a", "cinnabar": "9a3a2c",
    "hay_block": "a68b0c", "pumpkin": "c6761d", "carved_pumpkin": "c6761d",
    "melon_block": "6f9123", "cactus": "5a8a2a", "reeds": "8eb766",
    "bone_block": "d1cdb4", "web": "dadada", "bee_nest": "c69a46",
    # Erze
    "coal_ore": "6e6e6e", "iron_ore": "887f77", "copper_ore": "7d7e78", "gold_ore": "8f8b77",
    "redstone_ore": "8c6d6d", "lit_redstone_ore": "8c6d6d", "lapis_ore": "6b7489",
    "diamond_ore": "7a8e8d", "emerald_ore": "75887c",
    "raw_iron_block": "a5876a", "raw_copper_block": "9a6a4f",
    # Pflanzen (sichtbar von oben)
    "leaf_litter": "9c6a37", "pink_petals": "f2b6d0", "wildflowers": "d7cf6a",
    "waterlily": ("208030", SOLID), "big_dripleaf": ("6f9e36", SOLID),
    "small_dripleaf_block": "6f9e36", "azalea": "65832e", "flowering_azalea": "7a7b4b",
    "azalea_leaves": "5a7329", "azalea_leaves_flowered": "6f6e4c",
    "brown_mushroom_block": "966f53", "red_mushroom_block": "c82e2d", "mushroom_stem": "cbc4b9",
    "mangrove_roots": "4b3c28", "muddy_mangrove_roots": "463b2e",
    "bush": ("6c8f3c", TINT_FOLIAGE), "firefly_bush": "5a6b3a",
    "sweet_berry_bush": "335836", "wheat": "a69a3c", "carrots": "4e8c2a",
    "potatoes": "4e8c2a", "beetroot": "4e8c2a", "melon_stem": "6b8f2a", "pumpkin_stem": "6b8f2a",
    "creaking_heart": "6c5b4f", "shelf_mushroom": "8a6748",
    # Bauten
    "stone_bricks": "7a797a", "mossy_stone_bricks": "737960", "cracked_stone_bricks": "767576",
    "chiseled_stone_bricks": "787778", "smooth_stone": "9f9f9f",
    "brick_block": "966152", "nether_brick": "2c1519", "prismarine": "639c97",
    "prismarine_bricks": "63ab9e", "dark_prismarine": "335b4b", "sea_lantern": "acc8be",
    "quartz_block": "ece6df", "tuff_bricks": "62675f", "chiseled_tuff_bricks": "62675f",
    "chiseled_tuff": "5d635b", "deepslate_bricks": "474747", "deepslate_tiles": "363637",
    "chiseled_deepslate": "363637",
    "glass": ("d9e8ea", SOLID), "glass_pane": ("d9e8ea", SOLID), "iron_bars": "8a8b89",
    "iron_block": "dcdcdc", "gold_block": "f6d03d", "diamond_block": "62ede4",
    "emerald_block": "2acb57", "lapis_block": "1e438c", "redstone_block": "af1805",
    "coal_block": "101010", "copper_block": "c06c50", "bookshelf": "6c5839",
    "crafting_table": "77593a", "furnace": "6e6e6e", "lit_furnace": "6e6e6e",
    "blast_furnace": "6a6a69", "smoker": "6b6052", "barrel": "86643b", "chest": "9a6c2a",
    "trapped_chest": "9a6c2a", "ender_chest": "1a2b2c", "composter": "7a5530",
    "lectern": "ad8a54", "cartography_table": "674c33", "smithing_table": "3b3d4a",
    "fletching_table": "c5b47d", "loom": "c4a37b", "stonecutter_block": "7d7a76",
    "grindstone": "8e8e8e", "anvil": "444444", "enchanting_table": "4d2a2d",
    "brewing_stand": "7a6a56", "cauldron": "4a4a4a", "hopper": "3e3e3e", "jukebox": "6b4a35",
    "noteblock": "5e3f2b", "dispenser": "6e6e6e", "dropper": "6e6e6e", "observer": "4c4c4c",
    "piston": "998a6a", "sticky_piston": "7c9a62", "piston_arm_collision": "998a6a",
    "sticky_piston_arm_collision": "7c9a62", "tnt": "b63b28", "bell": "f6d03d",
    "lantern": "7a6a54", "campfire": "8b6d43", "soul_campfire": "50716b",
    "scaffolding": "ac8a52", "decorated_pot": "975a40", "flower_pot": "77432f",
    "mob_spawner": "1b2a35", "trial_spawner": "2b3943", "vault": "3a4549",
    "end_portal_frame": "5b7962", "portal": "5a0fb4", "end_portal": "0c0e17",
    "rail": "7c6c54", "golden_rail": "8f7b4a", "detector_rail": "7c6656",
    "activator_rail": "7c5a50", "redstone_wire": "9b0b0b",
    "bed": "a12722", "straw_bed": "b39b4a", "hardened_clay": "985e43",
    "white_wool_stairs": "e9ecec", "cake": "e4cdce", "beacon": "75ddd7",
    "target": "e2aa9e", "honey_block": "f5ad2c", "slime": "6fc05b", "sponge": "c3c048",
    "nether_brick_fence": "2c1519", "end_stone": "dbde9e", "purpur_block": "a77aa7",
    "shroomlight": "f09a48", "glowstone": "ac8654", "ochre_froglight": "f6e9b5",
    "verdant_froglight": "e1f2da", "pearlescent_froglight": "f3e1e6",
    "dried_kelp_block": "333e2a", "nether_wart_block": "741213", "warped_wart_block": "167779",
}

# Unsichtbar bzw. so klein, dass von oben der Boden darunter zählt
SKIP_PATTERNS = [
    r"^air$", r"_air$", r"light_block", r"structure_void", r"^barrier$", r"torch", r"_sign$",
    r"^wall_sign", r"banner", r"button", r"lever", r"trip_?wire", r"ladder", r"^vine$",
    r"glow_lichen", r"sculk_vein", r"cave_vines", r"hanging_roots", r"spore_blossom",
    r"short_grass", r"tall_grass", r"^fern$", r"large_fern", r"tallgrass", r"double_plant",
    r"deadbush", r"dead_bush", r"_sapling$", r"^sapling", r"flower$", r"tulip", r"poppy",
    r"dandelion", r"orchid", r"allium", r"azure_bluet", r"oxeye_daisy", r"cornflower",
    r"lily_of_the_valley", r"lilac", r"peony", r"rose_bush", r"sunflower", r"eyeblossom",
    r"red_shrub", r"_mushroom$", r"amethyst_bud", r"amethyst_cluster", r"candle", r"^chain$",
    r"iron_chain", r"pressure_plate", r"frame$", r"^skull", r"_head$", r"repeater",
    r"comparator", r"daylight_detector", r"fire_coral_fan", r"_coral_fan", r"seagrass_tall",
    r"pitcher_plant", r"torchflower", r"_roots$", r"nether_sprouts", r"fern",
    r"hanging_moss", r"^fire$", r"soul_fire", r"pointed_dripstone", r"sulfur_spike",
    r"icicle", r"ice_crystal", r"lightning_rod", r"end_rod", r"_pane$", r"iron_bars",
    r"fence_gate", r"^web$", r"tripwire_hook",
]
WATER_PATTERNS = [r"^water$", r"flowing_water", r"bubble_column", r"seagrass", r"^kelp",
                  r"kelp_plant", r"sea_pickle", r"coral$", r"coral_block"]

_skip_re = re.compile("|".join(SKIP_PATTERNS))
_water_re = re.compile("|".join(WATER_PATTERNS))


def _dye_of(name):
    for d in sorted(DYES, key=len, reverse=True):
        if name.startswith(d + "_"):
            return d
    return None


def classify(full_name):
    """Gibt (art, rgb, tönung) für einen Blocknamen zurück."""
    name = full_name.split(":", 1)[-1]
    if _water_re.search(name):
        return WATER, _rgb("3f76e4"), NO_TINT
    if name in BLOCKS:
        v = BLOCKS[name]
        if isinstance(v, tuple):
            col, extra = v
            if extra in (TINT_GRASS, TINT_FOLIAGE):
                return SOLID, _rgb(col), extra
            return extra, _rgb(col), NO_TINT
        return SOLID, _rgb(v), NO_TINT
    if _skip_re.search(name) and "glass" not in name.replace("_pane", "") or name.endswith("glass_pane"):
        return SKIP, (0, 0, 0), NO_TINT

    dye = _dye_of(name)
    if dye:
        if "glazed_terracotta" in name:
            return SOLID, _rgb(DYES[dye]), NO_TINT
        if "terracotta" in name:
            return SOLID, _rgb(TERRACOTTA[dye]), NO_TINT
        if "concrete" in name:
            return SOLID, _rgb(CONCRETE[dye]), NO_TINT
        if "stained_glass" in name:
            r, g, b = _rgb(DYES[dye])
            return SOLID, ((r + 220) // 2, (g + 220) // 2, (b + 220) // 2), NO_TINT
        return SOLID, _rgb(DYES[dye]), NO_TINT  # Wolle, Teppich, Bett, Shulker …

    if name.endswith("leaves") or "leaves" in name:
        for wood, (_, _, leaf) in WOODS.items():
            if name.startswith(wood):
                if leaf:
                    return SOLID, _rgb(leaf), NO_TINT
                break
        if "poplar" in name:  # neue Pappeln: Herbstfarben
            if name.startswith("orange"):
                return SOLID, _rgb("c9782c"), NO_TINT
            if name.startswith("red"):
                return SOLID, _rgb("a63a2a"), NO_TINT
            if name.startswith("yellow"):
                return SOLID, _rgb("d1b13c"), NO_TINT
        return SOLID, _rgb("6c8f3c"), TINT_FOLIAGE

    for wood, (planks, log, _) in WOODS.items():
        if wood in name:
            if re.search(r"_log$|_wood$|_stem$|_hyphae$|^stripped", name):
                return SOLID, _rgb(log), NO_TINT
            return SOLID, _rgb(planks), NO_TINT
    if name.startswith(("wooden_", "trapdoor", "fence")) or name in ("planks", "log"):
        return SOLID, _rgb(WOODS["oak"][0]), NO_TINT

    if "copper" in name:
        if "oxidized" in name:
            return SOLID, _rgb("52a385"), NO_TINT
        if "weathered" in name:
            return SOLID, _rgb("6c9a6e"), NO_TINT
        if "exposed" in name:
            return SOLID, _rgb("a17e68"), NO_TINT
        return SOLID, _rgb("c06c50"), NO_TINT

    # Material-Stichwörter (Treppen, Stufen, Mauern …)
    for key, col in [
        ("deepslate", "4a4a4c"), ("blackstone", "2a2329"), ("tuff", "656a63"),
        ("mud_brick", "89694f"), ("nether_brick", "2c1519"), ("red_nether", "461015"),
        ("prismarine", "5ea495"), ("purpur", "a77aa7"), ("end_stone", "dbde9e"),
        ("quartz", "ece6df"), ("red_sandstone", "b5621f"), ("sandstone", "d8cb9b"),
        ("mossy_stone_brick", "737960"), ("mossy_cobblestone", "6e775f"),
        ("stone_brick", "7a797a"), ("brick", "966152"), ("cobblestone", "7a7a7a"),
        ("smooth_stone", "9f9f9f"), ("andesite", "868787"), ("diorite", "bdbcbd"),
        ("granite", "956756"), ("basalt", "4f4f55"), ("_ore", "7c7c7c"), ("stone", "7e7e7e"),
        ("slab", "9f9f9f"), ("wall", "7a7a7a"),
    ]:
        if key in name:
            return SOLID, _rgb(col), NO_TINT
    return SOLID, _rgb("8a8a8a"), NO_TINT


# --- Biome (Bedrock-IDs) -----------------------------------------------------
# (Gras, Laub, Wasser)
_DEFAULT_BIOME = ("8db753", "6fa63a", "3d63c8")
_B = {
    "ocean": ("8eb971", "71a74d", "3a62b8"), "deep_ocean": ("8eb971", "71a74d", "2c52a8"),
    "warm_ocean": ("8eb971", "71a74d", "2b8bc0"), "lukewarm_ocean": ("8eb971", "71a74d", "2f72c0"),
    "cold_ocean": ("8eb971", "71a74d", "2f4fae"), "frozen_ocean": ("80b497", "60a17b", "3d3fa8"),
    "river": ("8eb971", "71a74d", "3b66c8"), "frozen_river": ("80b497", "60a17b", "3b45b5"),
    "plains": ("91bd59", "77ab2f", "3d68c8"), "sunflower_plains": ("91bd59", "77ab2f", "3d68c8"),
    "desert": ("bfb755", "aea42a", "3a78b8"), "savanna": ("bfb755", "aea42a", "3a7ab0"),
    "forest": ("79c05a", "59ae30", "3d63c8"), "flower_forest": ("79c05a", "59ae30", "3d63c8"),
    "birch_forest": ("88bb67", "6ba941", "3d6ac0"), "dark_forest": ("507a32", "3f7a26", "3b60b8"),
    "taiga": ("86b783", "68a464", "2f6aa8"), "old_growth_taiga": ("86b87f", "68a55f", "2f6aa8"),
    "snowy": ("80b497", "60a17b", "2f52b0"), "swamp": ("6a7039", "6a7039", "4c6559"),
    "mangrove": ("8db127", "8db127", "3a7a6a"), "jungle": ("59c93c", "30bb0b", "2f88b8"),
    "sparse_jungle": ("64c73f", "3eb80f", "2f88b8"), "badlands": ("90814d", "9e814d", "4e7f81"),
    "windswept": ("8ab689", "6da36b", "2f6ab0"), "meadow": ("83bb6d", "63a948", "2f6ab8"),
    "cherry": ("b6db61", "b6db61", "4f8fc8"), "mushroom": ("55c93f", "2bbb0f", "4f5fa8"),
    "stony_peaks": ("9abe4b", "82ac1e", "3d63c8"), "pale_garden": ("778272", "878d76", "5f7381"),
    "lush_caves": ("91bd59", "77ab2f", "3d68c8"), "beach": ("91bd59", "77ab2f", "3a7ac0"),
}
BIOME_IDS = {
    0: "ocean", 1: "plains", 2: "desert", 3: "windswept", 4: "forest", 5: "taiga", 6: "swamp",
    7: "river", 10: "frozen_ocean", 11: "frozen_river", 12: "snowy", 13: "snowy",
    14: "mushroom", 15: "mushroom", 16: "beach", 17: "desert", 18: "forest", 19: "taiga",
    20: "windswept", 21: "jungle", 22: "jungle", 23: "sparse_jungle", 24: "deep_ocean",
    25: "windswept", 26: "snowy", 27: "birch_forest", 28: "birch_forest", 29: "dark_forest",
    30: "snowy", 31: "snowy", 32: "old_growth_taiga", 33: "old_growth_taiga", 34: "windswept",
    35: "savanna", 36: "savanna", 37: "badlands", 38: "badlands", 39: "badlands",
    40: "warm_ocean", 41: "warm_ocean", 42: "lukewarm_ocean", 43: "lukewarm_ocean",
    44: "cold_ocean", 45: "cold_ocean", 46: "frozen_ocean", 47: "frozen_ocean",
    48: "jungle", 49: "jungle", 129: "sunflower_plains", 130: "desert", 131: "windswept",
    132: "flower_forest", 133: "taiga", 134: "swamp", 140: "snowy", 149: "jungle",
    151: "sparse_jungle", 155: "birch_forest", 156: "birch_forest", 157: "dark_forest",
    158: "snowy", 160: "old_growth_taiga", 161: "old_growth_taiga", 162: "windswept",
    163: "savanna", 164: "savanna", 165: "badlands", 166: "badlands", 167: "badlands",
    182: "snowy", 183: "snowy", 184: "snowy", 185: "snowy", 186: "meadow", 187: "lush_caves",
    188: "windswept", 189: "stony_peaks", 190: "windswept", 191: "mangrove", 192: "cherry",
    193: "pale_garden",
}


def biome_colors(biome_id):
    g, f, w = _B.get(BIOME_IDS.get(biome_id, ""), _DEFAULT_BIOME)
    return _rgb(g), _rgb(f), _rgb(w)
