package tz.co.cotronics.security;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.javamail.JavaMailSender;
import tz.co.cotronics.entity.AdminUser;
import tz.co.cotronics.repository.AdminUserRepository;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class WorkspaceSecurityTest {
    @Test void railwayRequiresProxy() throws Exception {
        var req = new MockHttpServletRequest();
        assertTrue(new WorkspaceProxy("production","","https://example.com").reject(req));
        assertFalse(new WorkspaceProxy("","","http://localhost").reject(req));
        var proxy = spy(new WorkspaceProxy("production","","https://example.com"));
        doReturn(true).when(proxy).matches(any());
        req.addHeader("X-Workspace-Proof","a".repeat(64));
        assertFalse(proxy.reject(req));
    }

    @Test void pollingDoesNotExtendIdleSession() {
        var users = mock(AdminUserRepository.class);
        var user = new AdminUser();
        when(users.findByEmailIgnoreCase("staff")).thenReturn(java.util.Optional.of(user));
        var req = new MockHttpServletRequest("GET","/api/admin/preview/drafts");
        req.setUserPrincipal(() -> "staff");
        var res = new MockHttpServletResponse();
        var guard = new SessionGuard(users);
        var session = req.getSession();
        long now = System.currentTimeMillis();
        session.setAttribute("accountStamp", SessionGuard.stamp(user));
        session.setAttribute("lastStaffAction", now - 60_000);
        assertTrue(guard.preHandle(req,res,this));
        assertEquals(now - 60_000,session.getAttribute("lastStaffAction"));
        session.setAttribute("lastStaffAction",now - 1_200_000);
        assertFalse(guard.preHandle(req,res,this));
        assertEquals(401,res.getStatus());
        assertNull(req.getSession(false));
    }

    @Test void unfamiliarBrowserTriggersEmailAndRecognizedBrowserDoesNot() {
        var db = mock(JdbcTemplate.class);
        var mail = mock(JavaMailSender.class);
        var alerts = new LoginAlerts(db,mail,true,true,"staff@example.org");
        var user = mock(AdminUser.class);
        when(user.getId()).thenReturn(123L);
        when(user.getEmail()).thenReturn("editor@example.org");
        var req = new MockHttpServletRequest();
        var res = new MockHttpServletResponse();
        alerts.check(user,req,res);
        verify(mail,timeout(3000)).send(any(org.springframework.mail.SimpleMailMessage.class));
        var cookie = res.getCookie("workspaceDevice");
        assertTrue(cookie.isHttpOnly() && cookie.getSecure());
        req.setCookies(cookie);
        String hash = LoginAlerts.digest(cookie.getValue(),user);
        when(db.queryForObject(anyString(),eq(Boolean.class),eq(123L),eq(hash))).thenReturn(true);
        var known = new MockHttpServletResponse();
        alerts.check(user,req,known);
        assertNull(known.getCookie("workspaceDevice"));
    }
}
