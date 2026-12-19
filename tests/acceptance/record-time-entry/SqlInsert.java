import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;

/**
 * Inserts one row into time_entry with plain SQL, as a path other than the API. Run by the
 * acceptance spec with `java -cp <mssql-jdbc jar> SqlInsert.java userId date hours note`, against
 * the database in DATABASE_URL, DATABASE_USER and DATABASE_PASSWORD. The application keeps its
 * tables in a throwaway schema (t_ and 16 hex digits): the newest one that holds time_entry is
 * the running application's.
 */
public class SqlInsert {
  public static void main(String[] a) throws Exception {
    try (Connection c =
        DriverManager.getConnection(
            System.getenv("DATABASE_URL"),
            System.getenv("DATABASE_USER"),
            System.getenv("DATABASE_PASSWORD"))) {
      String schema = null;
      try (Statement s = c.createStatement();
          ResultSet r =
              s.executeQuery(
                  "select top 1 sc.name from sys.tables t join sys.schemas sc on sc.schema_id = t.schema_id"
                      + " where t.name = 'time_entry' and sc.name like 't[_]%' order by t.create_date desc")) {
        if (r.next()) schema = r.getString(1);
      }
      if (schema == null) throw new IllegalStateException("no time_entry table found");
      String sql =
          "insert into [" + schema + "].time_entry (user_id, entry_date, hours, note, created_at)"
              + " values (?, ?, ?, ?, sysutcdatetime())";
      try (PreparedStatement p = c.prepareStatement(sql)) {
        p.setString(1, a[0]);
        p.setString(2, a[1]);
        p.setBigDecimal(3, new java.math.BigDecimal(a[2]));
        p.setString(4, a[3]);
        p.executeUpdate();
      }
    }
  }
}
