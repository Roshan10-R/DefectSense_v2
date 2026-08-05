from pathlib import Path
import xml.etree.ElementTree as ET

# Dataset root
ROOT = Path("data/raw/NEU-DET")

CLASS_MAP = {
    "crazing": 0,
    "inclusion": 1,
    "patches": 2,
    "pitted_surface": 3,
    "rolled-in_scale": 4,
    "scratches": 5,
}


def convert_split(split):
    xml_dir = ROOT / split / "annotations"
    img_dir = ROOT / split / "images"
    label_dir = ROOT / split / "labels"

    label_dir.mkdir(exist_ok=True)

    for xml_file in xml_dir.glob("*.xml"):
        tree = ET.parse(xml_file)
        root = tree.getroot()

        width = float(root.find("size/width").text)
        height = float(root.find("size/height").text)

        lines = []

        for obj in root.findall("object"):
            cls = obj.find("name").text
            cls_id = CLASS_MAP[cls]

            box = obj.find("bndbox")

            xmin = float(box.find("xmin").text)
            ymin = float(box.find("ymin").text)
            xmax = float(box.find("xmax").text)
            ymax = float(box.find("ymax").text)

            x_center = ((xmin + xmax) / 2) / width
            y_center = ((ymin + ymax) / 2) / height
            w = (xmax - xmin) / width
            h = (ymax - ymin) / height

            lines.append(
                f"{cls_id} {x_center:.6f} {y_center:.6f} {w:.6f} {h:.6f}"
            )

        txt_file = label_dir / (xml_file.stem + ".txt")

        with open(txt_file, "w") as f:
            f.write("\n".join(lines))

    print(f"{split}: converted {len(list(xml_dir.glob('*.xml')))} files")


convert_split("train")
convert_split("validation")

print("Done!")