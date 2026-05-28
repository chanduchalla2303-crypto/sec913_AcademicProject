from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path

gateway_main = Path(__file__).parent / "fastapi-gateway" / "main.py"
spec = spec_from_file_location("fastapi_gateway_main", gateway_main)

if spec is None or spec.loader is None:
    raise RuntimeError("Could not load fastapi-gateway/main.py")

module = module_from_spec(spec)
spec.loader.exec_module(module)

app = module.app
