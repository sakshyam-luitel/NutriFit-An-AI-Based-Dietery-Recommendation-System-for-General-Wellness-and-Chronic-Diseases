"""Management command to load diseases from CSV file."""

import csv
from pathlib import Path
from django.core.management.base import BaseCommand
from django.conf import settings
from api.models import Disease


class Command(BaseCommand):
    help = 'Load diseases from CSV file into database'
    
    def add_arguments(self, parser):
        parser.add_argument('--path', type=str, default=None, help='Path to diseases CSV file')
    
    def handle(self, *args, **options):
        csv_path = options['path'] or settings.DISEASE_DATA_PATH
        csv_path = Path(csv_path)
        
        if not csv_path.exists():
            self.stderr.write(self.style.ERROR(f'CSV file not found: {csv_path}'))
            return
        
        self.stdout.write(f'Loading diseases from {csv_path}...')
        
        count = 0
        with open(csv_path, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            
            for row in reader:
                defaults = {
                        'name': row['name'],
                        'category': row['category'],
                        'description': row['description'],
                        'calories_influence': float(row['calories_influence']),
                        'fat_influence': float(row['fat_influence']),
                        'sat_fat_influence': float(row['sat_fat_influence']),
                        'sodium_influence': float(row['sodium_influence']),
                        'carbs_influence': float(row['carbs_influence']),
                        'fiber_influence': float(row['fiber_influence']),
                        'sugar_influence': float(row['sugar_influence']),
                        'protein_influence': float(row['protein_influence']),
                    }
                # Add cholesterol_influence if present in CSV, otherwise default to 0.0
                if 'cholesterol_influence' in row:
                    defaults['cholesterol_influence'] = float(row['cholesterol_influence'])

                Disease.objects.update_or_create(
                    id=int(row['id']),
                    defaults=defaults,
                )
                count += 1
        
        self.stdout.write(self.style.SUCCESS(f'Successfully loaded {count} diseases'))
