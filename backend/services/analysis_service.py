from datetime import datetime

from ..database import (
    submissions_collection,
    results_collection,
    users_collection
)

from ..core.decision import analyze_pairs


def run_analysis(
    assignment_id: str,
    created_by: str | None = None
):

    dept_from_id = assignment_id.split("-")[0].upper()

    students = list(submissions_collection.find(
        {
            "assignment_id": assignment_id,
            "dept": dept_from_id
        },
        {"_id": 0}
    ))

    # Fetch emails from users collection
    for student in students:
        if "email" not in student or not student.get("email"):
            user = users_collection.find_one(
                {"roll": student.get("roll")},
                {"email": 1}
            )
            student["email"] = user.get("email") if user else None

    if len(students) < 2:
        return {
            "error": "Need at least 2 submissions",
            "total_students": len(students),
            "students": [],
            "matrix": [],
            "results": []
        }

    matrix, flagged = analyze_pairs([student["text"] for student in students])
    results = [
        {
            "student1": students[i]["roll"],
            "student2": students[j]["roll"],
            "score": result["final_score"],
            "status": result["status"],
            "email1": students[i]["email"],
            "email2": students[j]["email"],
        }
        for i, j, result in flagged
    ]

    student_rolls = [s.get("roll") for s in students]

    update_data = {
        "matrix": matrix,
        "results": results,
        "students": student_rolls,
        "total_students": len(students),
        "assignment_id": assignment_id
    }

    if created_by:
        update_data["created_by"] = created_by
        update_data["created_at"] = datetime.utcnow().isoformat() + "Z"
        update_data["created_at_dt"] = datetime.utcnow()

    results_collection.update_one(
        {"assignment_id": assignment_id},
        {"$set": update_data},
        upsert=True
    )

    return {
        "total_students": len(students),
        "students": student_rolls,
        "matrix": matrix,
        "results": results
    }