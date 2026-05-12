import requests
import json
import time

BASE_URL = "http://localhost:8081/api/v1"

# Test Data
PATIENT_EMAIL = "test_patient_e2e@example.com"
DOCTOR_EMAIL = "test_doctor_e2e@example.com" # Assuming seeded or registered separately, but let's register one dynamically if needed or assume user has one. Actually, let's Register a fresh Patient.
PASSWORD = "password123"

def print_step(step_name):
    print(f"\n--- {step_name} ---")

def register_user(email, role):
    url = f"{BASE_URL}/auth/register"
    payload = {
        "email": email,
        "password": PASSWORD,
        "firstName": "Test",
        "lastName": "User",
        "role": role,
        "phoneNumber": "1234567890"
    }
    response = requests.post(url, json=payload)
    if response.status_code == 200:
        print(f"Registered {role}: Success")
        return response.json()
    else:
        print(f"Registered {role}: Failed {response.status_code} - {response.text}")
        return None

def login(email):
    url = f"{BASE_URL}/auth/login"
    payload = {
        "email": email,
        "password": PASSWORD
    }
    response = requests.post(url, json=payload)
    if response.status_code == 200:
        print("Login: Success")
        return response.json()['token']
    else:
        print(f"Login: Failed {response.status_code}")
        return None

def book_appointment(token, doctor_id):
    url = f"{BASE_URL}/patient/book-appointment"
    headers = {"Authorization": f"Bearer {token}"}
    payload = {
        "doctorId": doctor_id,
        "appointmentDate": "15-12-2025",
        "hourSlot": 10,
        "reason": "E2E Test Checkup"
    }
    response = requests.post(url, json=payload, headers=headers)
    if response.status_code == 200:
        print("Book Appointment: Success")
        return response.json()['id']
    else:
        print(f"Book Appointment: Failed {response.status_code} - {response.text}")
        return None

def add_insurance(token, patient_id):
    url = f"{BASE_URL}/insurance/add"
    headers = {"Authorization": f"Bearer {token}"}
    payload = {
        "policyNumber": f"POL-E2E-{patient_id}",
        "provider": "E2E Health",
        "coverage": 10000.0,
        "startDate": "01-01-2025",
        "endDate": "31-12-2026",
        "status": "ACTIVE",
        "patientId": patient_id
    }
    response = requests.post(url, json=payload, headers=headers)
    if response.status_code == 200:
        print("Add Insurance: Success")
        return True
    else:
        print(f"Add Insurance: Failed {response.status_code} - {response.text}")
        return False

def complete_appointment(token, appointment_id, is_cash_payment):
    url = f"{BASE_URL}/doctor/update-appointment-status/{appointment_id}"
    headers = {"Authorization": f"Bearer {token}"}
    payload = {
        "status": "Completed",
        "isCashPayment": is_cash_payment
    }
    response = requests.put(url, json=payload, headers=headers)
    if response.status_code == 200:
        print(f"Complete Appointment (Cash={is_cash_payment}): Success")
        return True
    else:
        print(f"Complete Appointment: Failed {response.status_code} - {response.text}")
        return False

def check_bill_status(token, appointment_id):
    url = f"{BASE_URL}/payment/get-bill-by-appointment/{appointment_id}"
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.get(url, headers=headers)
    if response.status_code == 200:
        status = response.json()['status']
        print(f"Bill Status: {status}")
        return status, response.json()['id']
    else:
        print(f"Check Bill: Failed {response.status_code} - {response.text}")
        return None, None

def pay_bill_insurance(token, bill_id):
    url = f"{BASE_URL}/payment/pay-bill-insurance/{bill_id}"
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.post(url, headers=headers)
    if response.status_code == 200:
        print("Pay Bill Insurance: Success")
        return True
    else:
        print(f"Pay Bill Insurance: Failed {response.status_code} - {response.text}")
        return False

# --- Execution ---
print("Starting E2E Verification...")

# 1. Register Users
print_step("User Registration")
# Create unique email to allow re-runs
unique_suffix = str(int(time.time()))
patient_email = f"patient_{unique_suffix}@test.com"
doctor_email = f"doctor_{unique_suffix}@test.com" # We need a doctor to book with.
# NOTE: Doctor usually needs ADMIN to create. Let's try registering as DOCTOR directly if allowed, or we might fail if seed data isn't there.
# Checking AuthController -> register allows any role? Yes, based on code view.
register_user(patient_email, "PATIENT")
doc_res = register_user(doctor_email, "DOCTOR")
doctor_id = doc_res['id'] if doc_res else 1 # Fallback to 1 if failed (maybe seed exists)
# Wait, doctor registration returns User ID, but we need Doctor ID for booking.
# Doctor creation usually involves linking to a Department. 
# Simplification: Use Doctor ID 1 (Assuming Seeded Doctor exists). If not, booking will fail.
# Check if we can get list of doctors. 
# Let's assume Doctor ID 1 exists for now based on user's manual testing attempt with doctorId: 3.

patient_token = login(patient_email)
doctor_token = login(doctor_email)
admin_token = login(patient_email) # Reusing patient check for now, ideally need ADMIN for insurance sometimes.

if not patient_token:
    print("CRITICAL: Cannot get patient token. Exiting.")
    exit(1)

# 2. Scenario A: Cash Payment
print_step("Scenario A: Cash Payment")
appt_id_cash = book_appointment(patient_token, 1) # Trying Doc ID 1
if appt_id_cash:
    # Doctor completes with Cash Payment = True
    complete_appointment(doctor_token, appt_id_cash, True)
    # Check Bill
    status, _ = check_bill_status(patient_token, appt_id_cash)
    if status == "PAID":
        print("✅ SUCCESS: Cash Payment Flow Verified")
    else:
        print(f"❌ FAILURE: Expected PAID, got {status}")

# 3. Scenario B: Insurance Payment
print_step("Scenario B: Insurance Payment")
# Add Insurance first
# We need patient ID. Login response doesn't give ID directly? 
# Patient Profile endpoint gives ID.
# Let's assume we can add insurance using the patient token if allowed.
# Controller: /insurance/add -> allowed for PATIENT? Yes, corrected in SecurityConfig.
# We need patientId in body.
# Get Profile to get ID.
profile_res = requests.get(f"{BASE_URL}/patient/get-patient-profile", headers={"Authorization": f"Bearer {patient_token}"})
patient_id = profile_res.json()['id']
print(f"Patient ID: {patient_id}")

add_insurance(patient_token, patient_id)

appt_id_ins = book_appointment(patient_token, 1)
if appt_id_ins:
    # Doctor completes with Cash Payment = FALSE
    complete_appointment(doctor_token, appt_id_ins, False)
    
    # Check Bill -> Should be PENDING
    status, bill_id = check_bill_status(patient_token, appt_id_ins)
    if status == "PENDING":
        print("✅ Step 1: Bill is Pending (Correct)")
        
        # Pay with Insurance
        pay_bill_insurance(patient_token, bill_id)
        
        # Check Status again
        status_final, _ = check_bill_status(patient_token, appt_id_ins)
        if status_final == "PAYMENT_INSURANCE":
             print("✅ SUCCESS: Insurance Payment Flow Verified")
        else:
             print(f"❌ FAILURE: Expected PAYMENT_INSURANCE, got {status_final}")
    else:
        print(f"❌ FAILURE: Expected PENDING, got {status}")
