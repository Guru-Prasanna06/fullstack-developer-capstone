import json
from unittest.mock import patch
from django.test import TestCase, Client
from django.contrib.auth.models import User
from .models import CarMake, CarModel


class CarModelTests(TestCase):
    def setUp(self):
        self.make = CarMake.objects.create(
            name="Toyota",
            description="Reliable Japanese automaker"
        )
        self.model = CarModel.objects.create(
            car_make=self.make,
            name="Camry",
            type="SEDAN",
            year=2023
        )

    def test_car_make_str(self):
        self.assertEqual(str(self.make), "Toyota")

    def test_car_model_str(self):
        self.assertEqual(str(self.model), "Toyota Camry")


class DjangoAppViewTests(TestCase):
    def setUp(self):
        self.client = Client()
        self.user = User.objects.create_user(
            username="testbuyer",
            password="StrongPassword123!",
            first_name="Guru",
            last_name="Prasanna",
            email="guruprasanna@example.com"
        )

    def test_static_pages_render(self):
        for route in ["/", "/about/", "/contact/"]:
            response = self.client.get(route)
            self.assertEqual(response.status_code, 200)

    def test_get_cars_populates_and_returns_list(self):
        response = self.client.get("/djangoapp/get_cars")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("CarModels", data)
        self.assertGreater(len(data["CarModels"]), 0)

    def test_login_logout_flow(self):
        login_res = self.client.post(
            "/djangoapp/login",
            data=json.dumps({
                "userName": "testbuyer",
                "password": "StrongPassword123!"
            }),
            content_type="application/json"
        )
        self.assertEqual(login_res.status_code, 200)
        self.assertEqual(login_res.json()["status"], "Authenticated")

        logout_res = self.client.get("/djangoapp/logout")
        self.assertEqual(logout_res.status_code, 200)
        self.assertEqual(logout_res.json()["userName"], "")

    def test_login_invalid_credentials(self):
        res = self.client.post(
            "/djangoapp/login",
            data=json.dumps({
                "userName": "testbuyer",
                "password": "WrongPassword"
            }),
            content_type="application/json"
        )
        self.assertEqual(res.status_code, 401)
        self.assertNotIn("status", res.json())

    def test_registration_success_and_duplicate(self):
        payload = {
            "userName": "newdriver",
            "firstName": "Aarav",
            "lastName": "Kumar",
            "email": "aarav@example.com",
            "password": "SafePassword123!"
        }
        res = self.client.post(
            "/djangoapp/register",
            data=json.dumps(payload),
            content_type="application/json"
        )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["status"], "Authenticated")

        dup = self.client.post(
            "/djangoapp/register",
            data=json.dumps(payload),
            content_type="application/json"
        )
        self.assertEqual(dup.status_code, 400)
        self.assertEqual(dup.json()["error"], "Already Registered")

    def test_registration_missing_fields(self):
        res = self.client.post(
            "/djangoapp/register",
            data=json.dumps({"userName": "incomplete"}),
            content_type="application/json"
        )
        self.assertEqual(res.status_code, 400)

    def test_add_review_requires_auth(self):
        res = self.client.post(
            "/djangoapp/add_review",
            data=json.dumps({"review": "Great!"}),
            content_type="application/json"
        )
        self.assertEqual(res.status_code, 403)

    @patch("djangoapp.views.get_request")
    def test_get_dealerships_all_and_by_state(self, mock_get):
        mock_get.return_value = [
            {"id": 8, "full_name": "Bytecard Car Dealership", "state": "Kansas"}
        ]
        res_all = self.client.get("/djangoapp/get_dealers")
        self.assertEqual(res_all.status_code, 200)
        self.assertEqual(len(res_all.json()["dealers"]), 1)

        res_state = self.client.get("/djangoapp/get_dealers/Kansas")
        self.assertEqual(res_state.status_code, 200)
        self.assertEqual(res_state.json()["dealers"][0]["state"], "Kansas")

    @patch("djangoapp.views.get_request")
    def test_get_dealer_details(self, mock_get):
        mock_get.return_value = [{"id": 1, "full_name": "Holdlamis Car Dealership"}]
        res = self.client.get("/djangoapp/dealer/1")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["dealer"][0]["id"], 1)

    @patch("djangoapp.views.analyze_review_sentiments")
    @patch("djangoapp.views.get_request")
    def test_get_dealer_reviews_includes_sentiment(self, mock_get, mock_senti):
        mock_get.return_value = [{"id": 1, "review": "Fantastic services"}]
        mock_senti.return_value = {"sentiment": "positive"}
        res = self.client.get("/djangoapp/reviews/dealer/15")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["reviews"][0]["sentiment"], "positive")

    @patch("djangoapp.views.post_review")
    def test_add_review_authenticated(self, mock_post):
        mock_post.return_value = {"id": 51, "review": "Fantastic services"}
        self.client.force_login(self.user)
        res = self.client.post(
            "/djangoapp/add_review",
            data=json.dumps({
                "name": "Guru Prasanna",
                "dealership": 15,
                "review": "Fantastic services",
                "purchase": True,
                "purchase_date": "2026-12-01",
                "car_make": "Toyota",
                "car_model": "Camry",
                "car_year": 2023
            }),
            content_type="application/json"
        )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["status"], 200)
