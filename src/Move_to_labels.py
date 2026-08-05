from pathlib import Path
import shutil

base = Path("data/raw/NEU-DET")

for split in ["train", "validation"]:
    labels = base / split / "labels"

    classes = [
        "crazing",
        "inclusion",
        "patches",
        "pitted_surface",
        "rolled-in_scale",
        "scratches",
    ]

    for c in classes:
        (labels / c).mkdir(exist_ok=True)

    for txt in labels.glob("*.txt"):
        name = txt.stem.lower()

        if name.startswith("crazing"):
            dst = labels / "crazing"
        elif name.startswith("inclusion"):
            dst = labels / "inclusion"
        elif name.startswith("patches"):
            dst = labels / "patches"
        elif name.startswith("pitted_surface"):
            dst = labels / "pitted_surface"
        elif name.startswith("rolled-in_scale"):
            dst = labels / "rolled-in_scale"
        elif name.startswith("scratches"):
            dst = labels / "scratches"
        else:
            continue

        shutil.move(str(txt), dst / txt.name)

print("Done!")