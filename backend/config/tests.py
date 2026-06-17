import os
import tempfile
from pathlib import Path
from unittest.mock import patch

from django.test import SimpleTestCase

from .env import load_env_file


class EnvFileTests(SimpleTestCase):
    def test_loads_env_file_without_overriding_existing_values(self):
        with tempfile.TemporaryDirectory() as tmp_dir:
            env_path = Path(tmp_dir) / ".env"
            env_path.write_text(
                "\n".join(
                    [
                        "DEEPSEEK_API_KEY=file-key",
                        "DEEPSEEK_MODEL='deepseek-v4-pro'",
                        "# ignored comment",
                    ]
                ),
                encoding="utf-8",
            )

            with patch.dict(os.environ, {"DEEPSEEK_API_KEY": "process-key"}, clear=True):
                load_env_file(env_path)

                self.assertEqual(os.environ["DEEPSEEK_API_KEY"], "process-key")
                self.assertEqual(os.environ["DEEPSEEK_MODEL"], "deepseek-v4-pro")
