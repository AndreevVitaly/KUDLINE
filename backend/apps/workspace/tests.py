from django.contrib.auth import get_user_model
from django.contrib.auth.models import Permission
from django.test import TestCase
from rest_framework.test import APIClient
from apps.clients.models import Client,Estimate,EstimateItem,Order,OrderStatusHistory
from .models import AuditEvent

class WorkspaceSecurityTests(TestCase):
    def setUp(self):
        self.api=APIClient(); self.user=get_user_model().objects.create_user("manager",password="safe-test-password",is_staff=True)
        self.user.user_permissions.set(Permission.objects.filter(content_type__app_label__in=("clients","inquiries","workspace")))
    def test_anonymous_cannot_access_internal_data(self): self.assertIn(self.api.get("/api/internal/clients/").status_code,(401,403))
    def test_non_staff_cannot_access_workspace(self):
        user=get_user_model().objects.create_user("public",password="safe-test-password");self.api.force_authenticate(user);self.assertEqual(self.api.get("/api/internal/dashboard/").status_code,403)
    def test_manager_creates_client_and_audit_event(self):
        self.api.force_authenticate(self.user);r=self.api.post("/api/internal/clients/",{"display_name":"Тест","client_type":"legal"},format="json");self.assertEqual(r.status_code,201);self.assertTrue(AuditEvent.objects.filter(operation="created",object_uuid=r.data["id"]).exists())
    def test_status_change_has_history(self):
        client=Client.objects.create(display_name="Тест",client_type="legal");order=Order.objects.create(client=client,title="Заказ");self.api.force_authenticate(self.user);r=self.api.patch(f"/api/internal/orders/{order.pk}/",{"status":"estimation"},format="json");self.assertEqual(r.status_code,200);self.assertTrue(OrderStatusHistory.objects.filter(order=order,new_status="estimation",changed_by=self.user).exists())
    def test_public_site_still_available(self): self.assertEqual(self.client.get("/api/services/").status_code,200)
    def test_estimate_totals_and_version_clone(self):
        client=Client.objects.create(display_name="Заказчик",client_type="legal"); order=Order.objects.create(client=client,title="Навес"); self.user.is_superuser=True; self.user.save(update_fields=("is_superuser",)); self.api.force_authenticate(self.user)
        response=self.api.post("/api/internal/estimates/",{"order":str(order.pk),"title":"Смета","vat_rate":"20.00"},format="json"); self.assertEqual(response.status_code,201)
        estimate=Estimate.objects.get(pk=response.data["id"]); EstimateItem.objects.create(estimate=estimate,name="Изготовление",quantity="2",cost_price="100",sale_price="150",discount_percent="10")
        response=self.api.get(f"/api/internal/estimates/{estimate.pk}/"); self.assertEqual(response.data["cost_total"],"200.00"); self.assertEqual(response.data["subtotal"],"270.00"); self.assertEqual(response.data["total"],"324.00")
        clone=self.api.post(f"/api/internal/estimates/{estimate.pk}/clone/",{},format="json"); self.assertEqual(clone.status_code,201); self.assertEqual(clone.data["version"],2); self.assertEqual(len(clone.data["items"]),1)
    def test_ai_endpoint_is_optional(self):
        self.user.is_superuser=True; self.user.save(update_fields=("is_superuser",)); self.api.force_authenticate(self.user); response=self.api.post("/api/internal/ai/estimate-draft/",{"description":"Изготовить металлический навес из профильной трубы"},format="json"); self.assertEqual(response.status_code,503)
