"""
Load recipes from CSV into SQLite database.

Usage (standalone):
    python load_recipes_to_db.py --csv ../data/recipes.csv --db ../data/recipes.db

Usage (Django management style):
    python manage.py shell -c "from ml_engine.load_recipes_to_db import load_recipes; load_recipes()"
"""

import gc
import re
import sqlite3
import argparse
from pathlib import Path

import pandas as pd

BASE_DIR = Path(__file__).resolve().parent.parent
DEFAULT_CSV = BASE_DIR / 'data' / 'recipes.csv'
DEFAULT_DB = BASE_DIR / 'data' / 'recipes.db'

CHUNK_SIZE = 50000

COLUMN_MAP = {
    'RecipeId': 'id',
    'Name': 'name',
    'Description': 'description',
    'Keywords': 'keywords',
    'RecipeIngredientParts': 'ingredients',
    'RecipeInstructions': 'instructions',
    'Images': 'images_raw',
    'Calories': 'calories',
    'FatContent': 'fat_g',
    'SaturatedFatContent': 'saturated_fat_g',
    'CholesterolContent': 'cholesterol_mg',
    'SodiumContent': 'sodium_mg',
    'CarbohydrateContent': 'carbohydrates_g',
    'FiberContent': 'fiber_g',
    'SugarContent': 'sugar_g',
    'ProteinContent': 'protein_g',
    'RecipeServings': 'servings',
    'PrepTime': 'prep_time',
    'CookTime': 'cook_time',
    'TotalTime': 'total_time',
}

NUMERIC_COLS = [
    'calories', 'fat_g', 'saturated_fat_g', 'cholesterol_mg',
    'sodium_mg', 'carbohydrates_g', 'fiber_g', 'sugar_g', 'protein_g',
]


def classify_meal_category(calories: float) -> str:
    if calories < 400:
        return 'breakfast'
    elif calories < 700:
        return 'lunch'
    return 'dinner'


def extract_image_url(raw: str) -> str:
    if not raw or raw == 'nan':
        return ''
    urls = re.findall(r'https?://[^"\s,)]+', str(raw))
    return urls[0] if urls else ''


def create_schema(conn: sqlite3.Connection):
    cur = conn.cursor()
    cur.execute('DROP TABLE IF EXISTS recipes')
    cur.execute('''
        CREATE TABLE recipes (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT,
            category TEXT NOT NULL,
            keywords TEXT,
            ingredients TEXT,
            instructions TEXT,
            image_url TEXT,
            calories REAL NOT NULL,
            fat_g REAL DEFAULT 0,
            saturated_fat_g REAL DEFAULT 0,
            cholesterol_mg REAL DEFAULT 0,
            sodium_mg REAL DEFAULT 0,
            carbohydrates_g REAL DEFAULT 0,
            fiber_g REAL DEFAULT 0,
            sugar_g REAL DEFAULT 0,
            protein_g REAL DEFAULT 0,
            servings REAL DEFAULT 1,
            prep_time TEXT,
            cook_time TEXT,
            total_time TEXT
        )
    ''')
    conn.commit()


def create_indexes(conn: sqlite3.Connection):
    cur = conn.cursor()
    indexes = [
        'CREATE INDEX IF NOT EXISTS idx_category ON recipes(category)',
        'CREATE INDEX IF NOT EXISTS idx_calories ON recipes(calories)',
        'CREATE INDEX IF NOT EXISTS idx_protein ON recipes(protein_g)',
        'CREATE INDEX IF NOT EXISTS idx_sodium ON recipes(sodium_mg)',
        'CREATE INDEX IF NOT EXISTS idx_sugar ON recipes(sugar_g)',
        'CREATE INDEX IF NOT EXISTS idx_cholesterol ON recipes(cholesterol_mg)',
    ]
    for sql in indexes:
        cur.execute(sql)
    conn.commit()


def load_recipes(csv_path=None, db_path=None, chunk_size=CHUNK_SIZE):
    csv_path = Path(csv_path or DEFAULT_CSV)
    db_path = Path(db_path or DEFAULT_DB)

    if not csv_path.exists():
        raise FileNotFoundError(f"CSV not found: {csv_path}")

    db_path.parent.mkdir(parents=True, exist_ok=True)

    print(f"Loading recipes from {csv_path} -> {db_path}")

    conn = sqlite3.connect(str(db_path))
    create_schema(conn)

    total_loaded = 0
    total_skipped = 0

    for chunk_idx, chunk in enumerate(pd.read_csv(str(csv_path), chunksize=chunk_size)):
        rename_map = {k: v for k, v in COLUMN_MAP.items() if k in chunk.columns}
        chunk = chunk.rename(columns=rename_map)

        for col in NUMERIC_COLS:
            if col in chunk.columns:
                chunk[col] = pd.to_numeric(chunk[col], errors='coerce').fillna(0)

        # Filter out invalid rows
        valid = chunk[chunk['calories'] > 0].copy()
        total_skipped += len(chunk) - len(valid)

        valid['category'] = valid['calories'].apply(classify_meal_category)

        if 'images_raw' in valid.columns:
            valid['image_url'] = valid['images_raw'].astype(str).apply(extract_image_url)
        else:
            valid['image_url'] = ''

        # Truncate text fields
        for col in ['description']:
            if col in valid.columns:
                valid[col] = valid[col].astype(str).str[:500]
        for col in ['instructions']:
            if col in valid.columns:
                valid[col] = valid[col].astype(str).str[:1000]

        records = []
        for _, row in valid.iterrows():
            records.append((
                int(row.get('id', 0)),
                str(row.get('name', '')),
                str(row.get('description', '')),
                row['category'],
                str(row.get('keywords', '')),
                str(row.get('ingredients', '')),
                str(row.get('instructions', '')),
                row.get('image_url', ''),
                float(row['calories']),
                float(row.get('fat_g', 0)),
                float(row.get('saturated_fat_g', 0)),
                float(row.get('cholesterol_mg', 0)),
                float(row.get('sodium_mg', 0)),
                float(row.get('carbohydrates_g', 0)),
                float(row.get('fiber_g', 0)),
                float(row.get('sugar_g', 0)),
                float(row.get('protein_g', 0)),
                float(row.get('servings', 1) or 1),
                str(row.get('prep_time', '')),
                str(row.get('cook_time', '')),
                str(row.get('total_time', '')),
            ))

        conn.executemany('''
            INSERT OR REPLACE INTO recipes
            (id, name, description, category, keywords, ingredients, instructions,
             image_url, calories, fat_g, saturated_fat_g, cholesterol_mg, sodium_mg,
             carbohydrates_g, fiber_g, sugar_g, protein_g, servings,
             prep_time, cook_time, total_time)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        ''', records)

        total_loaded += len(records)
        if (chunk_idx + 1) % 3 == 0:
            conn.commit()
            print(f"  {total_loaded:,} recipes loaded...")

        del chunk, valid, records
        gc.collect()

    create_indexes(conn)
    conn.commit()

    count = conn.execute('SELECT COUNT(*) FROM recipes').fetchone()[0]
    print(f"\nDone! {count:,} recipes in database ({total_skipped:,} skipped)")

    for row in conn.execute('SELECT category, COUNT(*) FROM recipes GROUP BY category'):
        print(f"  {row[0]}: {row[1]:,}")

    db_size_mb = db_path.stat().st_size / (1024 * 1024)
    print(f"Database size: {db_size_mb:.1f} MB")

    conn.close()
    return count


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Load recipes CSV into SQLite')
    parser.add_argument('--csv', default=str(DEFAULT_CSV), help='Path to recipes.csv')
    parser.add_argument('--db', default=str(DEFAULT_DB), help='Output SQLite path')
    args = parser.parse_args()
    load_recipes(args.csv, args.db)
