-- =============================================================================
-- Triggers: updated_at, search_vector, category path
-- =============================================================================

CREATE OR REPLACE FUNCTION platform.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- updated_at on all major tables
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT table_schema, table_name
    FROM information_schema.columns
    WHERE column_name = 'updated_at'
      AND table_schema IN ('auth','catalog','inventory','commerce','marketing','engagement')
  LOOP
    EXECUTE format(
      'DROP TRIGGER IF EXISTS trg_%I_%I_updated_at ON %I.%I',
      r.table_schema, r.table_name, r.table_schema, r.table_name
    );
    EXECUTE format(
      'CREATE TRIGGER trg_%s_%s_updated_at
       BEFORE UPDATE ON %I.%I
       FOR EACH ROW EXECUTE PROCEDURE platform.set_updated_at()',
      r.table_schema, r.table_name, r.table_schema, r.table_name
    );
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION catalog.products_search_vector_update()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('turkish', coalesce(NEW.title, '')), 'A') ||
    setweight(to_tsvector('turkish', coalesce(NEW.description, '')), 'B');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_products_search_vector
  BEFORE INSERT OR UPDATE OF title, description ON catalog.products
  FOR EACH ROW EXECUTE PROCEDURE catalog.products_search_vector_update();

-- Stok rezervasyonu süresi dolunca quantity_reserved düşürme (cron/job ile de yapılır)
CREATE OR REPLACE FUNCTION inventory.release_expired_reservations()
RETURNS INTEGER AS $$
DECLARE
  affected INTEGER;
BEGIN
  WITH expired AS (
    UPDATE inventory.stock_reservations
    SET status = 'expired', updated_at = NOW()
    WHERE status = 'active' AND expires_at < NOW()
    RETURNING variant_id, warehouse_id, quantity
  )
  UPDATE inventory.stock_levels sl
  SET quantity_reserved = GREATEST(0, sl.quantity_reserved - e.quantity),
      version = sl.version + 1,
      updated_at = NOW()
  FROM expired e
  WHERE sl.variant_id = e.variant_id AND sl.warehouse_id = e.warehouse_id;

  GET DIAGNOSTICS affected = ROW_COUNT;
  RETURN affected;
END;
$$ LANGUAGE plpgsql;
