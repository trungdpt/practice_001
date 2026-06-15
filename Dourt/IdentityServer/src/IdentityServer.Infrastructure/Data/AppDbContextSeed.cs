using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Logging;
using Dourt.IdentityServer.Domain.Entities;

namespace Dourt.IdentityServer.Infrastructure.Data;

public class AppDbContextSeed
{
    public static async Task SeedAsync(
        UserManager<ApplicationUser> userManager,
        RoleManager<ApplicationRole> roleManager,
        ILogger<AppDbContextSeed> logger)
    {
        var roles = new[] { "Admin", "Manager", "User" };
        foreach (var roleName in roles)
        {
            if (!await roleManager.RoleExistsAsync(roleName))
            {
                await roleManager.CreateAsync(new ApplicationRole { Name = roleName });
                logger.LogInformation("Created role: {RoleName}", roleName);
            }
        }

        var adminEmail = "admin@dourt.com";
        if (await userManager.FindByEmailAsync(adminEmail) == null)
        {
            var adminUser = new ApplicationUser
            {
                UserName = adminEmail,
                Email = adminEmail,
                FullName = "System Admin",
                IsActive = true,
                CreatedAt = DateTimeOffset.UtcNow,
                EmailConfirmed = true
            };

            var result = await userManager.CreateAsync(adminUser, "v*7Un8b4rcN@<-RN");
            if (result.Succeeded)
            {
                await userManager.AddToRoleAsync(adminUser, "Admin");
                logger.LogInformation("Created admin user: {Email}", adminEmail);
            }
        }
    }
}
