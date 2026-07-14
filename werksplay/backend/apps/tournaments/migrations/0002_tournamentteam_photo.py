from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("tournaments", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="tournamentteam",
            name="photo",
            field=models.ImageField(blank=True, null=True, upload_to="tournaments/teams/"),
        ),
    ]
