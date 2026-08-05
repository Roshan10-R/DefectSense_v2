# Quality Control Inspection Guidelines — Steel Surface Defects

## Inspection Protocol

### Frequency
- 100% automated visual inspection recommended for Grade A steel
- Sampling inspection (every 10th coil) acceptable for Grade B structural steel
- Increase to 100% inspection if defect rate exceeds 3% in last 24 hours

### Threshold Settings
- Automotive/precision: CONF_THRESHOLD = 0.35 (catch more potential defects)
- Structural/general: CONF_THRESHOLD = 0.50 (reduce false positives)
- Current system default: CONF_THRESHOLD = 0.25 (maximum sensitivity)

### Defect Priority Matrix
| Defect Type      | Reject Threshold | Hold for Review | Accept with Note |
|-----------------|-----------------|-----------------|-----------------|
| Pitted Surface  | High severity   | Medium severity | Low severity    |
| Inclusion       | Greater than 3mm or high | Medium | Low, subsurface |
| Rolled-in Scale | Detaching/deep  | Medium          | Flush, small    |
| Scratches       | Greater than 0.3mm depth | 0.1–0.3mm | Less than 0.1mm |
| Crazing         | Greater than 20% coverage | 5–20% | Less than 5%   |
| Patches         | Subsurface      | Greater than 10mm squared | Less than 10mm squared |

## Trend Monitoring
- If same defect type appears in more than 5 consecutive inspections: escalate to process engineer
- Weekly defect distribution report should show no single type more than 40% of total defects
- Sudden spike in any defect category (more than 3 times baseline): stop line and inspect equipment

## Root Cause Investigation Triggers
- Crazing rate greater than 2%: Check furnace cooling profile
- Inclusion rate greater than 1%: Audit steelmaking deoxidation
- Rolled-in scale spike: Inspect descaling equipment immediately
- Scratch clusters: Identify direction, trace to specific guide or roll
