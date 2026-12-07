"""Quick test runner that works around path issues."""
import subprocess
import sys
from pathlib import Path

project_root = Path(__file__).parent
backend_tests = project_root / "backend" / "tests" / "test_backend.py"

print(f"Running tests from: {backend_tests}")
print("=" * 60)

result = subprocess.run(
    [sys.executable, "-m", "pytest", str(backend_tests), "-v", "--tb=short"],
    cwd=str(project_root),
    capture_output=False
)

sys.exit(result.returncode)
