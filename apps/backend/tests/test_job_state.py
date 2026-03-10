from app.models import Job


def test_job_defaults():
    job = Job(input_json="{}")
    assert job.status == "queued"
    assert job.progress == 0
